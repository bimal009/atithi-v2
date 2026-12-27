import { createAgent, providerStrategy } from "langchain";

import { AssistantRecord } from "@/features/assistant/schema";
import { ConversationRecord } from "@/features/conversation/schema";
import { PropertyRecord } from "@/features/properties/schema";
import { todayDate } from "@/lib/format";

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

    const agent = createAgent({
      model: chatModel,
      tools: assistant.checkRooms
        ? [getRoomTypesTool, getQuoteTool, checkAvailabilityTool]
        : [getRoomTypesTool],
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
Amenities: ${property.amenities.join(", ") || "(none listed)"}`
    : "Don't answer questions about the hotel or its rooms. Say someone from the team will reply."
}

Instructions from the hotel:
${assistant.instructions || "(none)"}

Rules (these override the hotel's instructions):
- Reply only to the new message. Use previous messages for context, such as dates and guest numbers.
- Answer hotel questions only from the hotel information and instructions. Never guess. If an amenity isn't listed, say you aren't sure.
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
- Don't state booking confirmations, and don't say a room is held or booked.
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
        },
        recursionLimit: 12,
      },
    );

    if (!result.structuredResponse) {
      throw new Error("Agent returned no structured response");
    }
    return result.structuredResponse;
  } catch (error) {
    console.error("chatWithAgent failed", error);
    const memberId = await assignMember(property, conversation, assistant);
    return {
      message: memberId
        ? FALLBACK_MESSAGE
        : `Sorry, I couldn't reach our team right now. Please call ${property.phone}.`,
      roomTypeIds: [],
    };
  }
};
