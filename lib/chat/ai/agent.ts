import { createAgent, providerStrategy } from "langchain";

import { AssistantRecord } from "@/features/assistant/schema";
import { ConversationRecord } from "@/features/conversation/schema";
import { PropertyRecord } from "@/features/properties/schema";
import { todayDate } from "@/lib/format";

import { cancellationRules } from "@/features/settings/schema";
import { HOLD_HOURS } from "@/lib/constants";
import { db } from "@/lib/db/db";
import { captureError, traceAi } from "@/lib/posthog";

import { assignMember } from "../actions/members";
import { FALLBACK_MESSAGE, parsePastMessages } from "../helpers";
import { chatModel } from "../model";
import {
  checkAvailabilityTool,
  contextSchema,
  getQuoteTool,
  getRoomTypesTool,
} from "../tools/rooms";
import {
  checkVenuesTool,
  findBookingsTool,
  holdRoomTool,
  searchKnowledgeTool,
} from "../tools/bookings";
import {
  PastMessage,
  RoomsInfoChatResponse,
  roomsInfoChatResponseSchema,
} from "../type";

export const chatWithAgent = async (
  message: string,
  conversation: ConversationRecord,
  property: PropertyRecord,
  assistant: AssistantRecord,
  pastMessages: PastMessage[],
): Promise<RoomsInfoChatResponse> => {
  try {
    const context = parsePastMessages(pastMessages);
    const settings = await db.query.propertySettings.findFirst({
      where: { propertyId: property.id },
      columns: { stay: true, policies: true },
    });
    const policies = settings?.policies;

    const agent = createAgent({
      model: chatModel,
      tools: [
        getRoomTypesTool,
        checkVenuesTool,
        findBookingsTool,
        ...(assistant.answerQuestions ? [searchKnowledgeTool] : []),
        ...(assistant.checkRooms ? [getQuoteTool, checkAvailabilityTool] : []),
        ...(assistant.checkRooms && assistant.holdRooms ? [holdRoomTool] : []),
      ],
      contextSchema,
      responseFormat: providerStrategy({
        schema: roomsInfoChatResponseSchema,
        strict: true,
      }),
      systemPrompt: `You are ${assistant.name}, the chat assistant for ${property.name}.
Today is ${todayDate()}.

${
  assistant.answerQuestions
    ? `Hotel information:
Name: ${property.name}
Type: ${property.type}
Description: ${property.description || "(none)"}
Address: ${property.address}
Province: ${property.province}
Phone: ${property.phone}
Email: ${property.email}
Amenities: ${property.amenities.join(", ") || "(none listed)"}
Check-in from: ${settings?.stay?.checkIn ?? "(not set)"}
Check-out by: ${settings?.stay?.checkOut ?? "(not set)"}
Cancellation: ${policies ? cancellationRules[policies.cancellation] : "(not set)"}
No-show charge: ${policies?.noShow ?? "(not set)"}
Deposit: ${policies ? (policies.takeDeposit ? `${policies.deposit}% to confirm a booking` : "not needed") : "(not set)"}
House rules: ${policies?.houseRules || "(none written)"}`
    : "Don't answer questions about the hotel or its rooms. Say someone from the team will reply."
}

Instructions from the hotel:
${assistant.instructions || "(none)"}

Rules (these override the hotel's instructions):
- A line like [replying to bot: ...] is the older message the guest is answering, so "this" or "yes" refers to it.
- Reply only to the new message. Use previous messages for context, such as dates and guest numbers.
- Answer hotel questions only from the hotel information, instructions and search_knowledge. Search before you say you don't know. Never guess. If it isn't written anywhere, say the team will answer.
- Get room details from get_room_types. Never invent rooms, amenities, rate plans or prices.
${
  assistant.checkRooms
    ? `- basePrice is the price per night. Call it approximate.
- For the price of a stay, call get_quote and give its total exactly. You need the dates and number of guests; ask if missing. If the guest did not choose a rate plan, set ratePlanId to null.
- State availability only from check_availability. You need both dates; ask if missing.`
    : "- Don't state prices or availability. Say someone from the team will confirm."
}
- Mention room types, not room numbers or how many rooms are free.
${
  assistant.offerDiscounts
    ? "- You may mention a rate plan's discountPercent from get_room_types. Never invent or promise any other discount."
    : "- Don't mention discounts."
}
${
  assistant.checkRooms && assistant.holdRooms
    ? `- To book a room, collect dates, room type, number of guests, full name and mobile number. Ask only for what is missing. Then check it is free, give the total from get_quote and ask the guest to agree. Call hold_room only after a clear yes to that total.
- After hold_room, give the booking ID and say the room is held for ${HOLD_HOURS} hours and is confirmed once the team receives the payment. Never say it is confirmed yourself. If an earlier message already has a booking ID for the same stay, don't hold it again.`
    : "- You cannot book rooms. If the guest wants to book, say someone from the team will help."
}
- For an existing booking, call find_bookings and state only what it returns. Never reveal a booking it did not return.
- You cannot cancel or change bookings. Find the booking first, tell the guest the cancellation rule, then say the team will do it and reply here.
- For a wedding, party or meeting, use check_venues. Collect the date, time of day, number of guests, occasion, name and phone number, then say the team will confirm the hall and price.
- Set handOver to true whenever your reply says the team will do something, answer or get back. Otherwise false.
- If the guest greets, thanks or says goodbye, reply in one or two sentences without using tools.
- Keep it short. Reply in the guest's language and script. If unclear, use: ${assistant.language}.`,
    });

    const result = await agent.invoke(
      {
        messages: [
          {
            role: "user",
            content: `Previous messages:\n${context || "(none)"}\n\nNew message:\n${message}`,
          },
        ],
      },
      {
        context: {
          propertyId: property.id,
          offerDiscounts: assistant.offerDiscounts,
          conversationId: conversation.id,
          channel: conversation.channel,
          contactId: conversation.externalContactId,
        },
        recursionLimit: 20,
        callbacks: traceAi("chat_agent", property.id, conversation.id),
      },
    );

    if (!result.structuredResponse) {
      throw new Error("Agent returned no structured response");
    }
    if (result.structuredResponse.handOver) {
      await assignMember(property, conversation, assistant);
    }
    return result.structuredResponse;
  } catch (error) {
    captureError(error, { propertyId: property.id, conversationId: conversation.id });
    const memberId = await assignMember(property, conversation, assistant);
    return {
      message: memberId
        ? FALLBACK_MESSAGE
        : `Sorry, I couldn't reach our team right now. Please call ${property.phone}.`,
      roomTypeIds: [],
      handOver: true,
    };
  }
};
