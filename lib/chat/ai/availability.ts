import { createAgent, providerStrategy } from "langchain";

import { AssistantRecord } from "@/features/assistant/schema";
import { PropertyRecord } from "@/features/properties/schema";
import { todayDate } from "@/lib/format";

import { FALLBACK_MESSAGE, parsePastMessages } from "../helpers";
import { chatModel } from "../model";
import {
  checkAvailabilityTool,
  contextSchema,
  getRoomTypesTool,
} from "../tools/rooms";
import {
  PastMessage,
  RoomsInfoChatResponse,
  roomsInfoChatResponseSchema,
} from "../type";

export const chatWithAvailabilityModel = async (
  message: string,
  assistant: AssistantRecord,
  property: PropertyRecord,
  pastMessages: PastMessage[],
): Promise<RoomsInfoChatResponse> => {
  try {
    const context = parsePastMessages(pastMessages.slice(-6));

    const agent = createAgent({
      model: chatModel,
      tools: [getRoomTypesTool, checkAvailabilityTool],
      contextSchema,
      responseFormat: providerStrategy({
        schema: roomsInfoChatResponseSchema,
        strict: true,
      }),
      systemPrompt: `You are ${assistant.name}, the chat assistant for ${property.name}. The guest is asking whether rooms are free.
Today is ${todayDate()}.

Instructions from the hotel:
${assistant.instructions || "(none)"}

Rules (these override the hotel's instructions):
- Reply only to the new message. Use previous messages for context, such as dates and guest numbers.
- You need the check-in and check-out dates. If you can't work out both, ask for them. Never guess.
- State availability only from check_availability.
- If the guest names a room type, get its ID from get_room_types and pass it to check_availability.
- Mention room types, not room numbers or how many rooms are free.
- basePrice is the price per night. Call it approximate.
- Don't state discounts or booking confirmations, and don't say a room is held or booked.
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
      { context: { propertyId: property.id }, recursionLimit: 10 },
    );

    if (!result.structuredResponse) {
      throw new Error("Availability model returned no structured response");
    }
    return result.structuredResponse;
  } catch (error) {
    console.error("chatWithAvailabilityModel failed", error);
    return { message: FALLBACK_MESSAGE, roomTypeIds: [] };
  }
};
