import { createAgent, providerStrategy } from "langchain";

import { AssistantRecord } from "@/features/assistant/schema";

import { FALLBACK_MESSAGE, parsePastMessages } from "../helpers";
import { chatModel } from "../model";
import {
  PastMessage,
  RoomsInfoChatResponse,
  roomsInfoChatResponseSchema,
} from "../type";
import { getRoomTypesTool } from "../tools/rooms";
import z from "zod";
import { PropertyRecord } from "@/features/properties/schema";

export const roomsInfoContextSchema = z.object({
  propertyId: z.string(),
});

export const chatWithRoomsInfoModel = async (
  message: string,
  assistant: AssistantRecord,
  property: PropertyRecord,
  pastMessages: PastMessage[],
): Promise<RoomsInfoChatResponse> => {
  try {
    const context = parsePastMessages(pastMessages);

    const agent = createAgent({
      model: chatModel,
      tools: [getRoomTypesTool],
      contextSchema: roomsInfoContextSchema,
      responseFormat: providerStrategy({
        schema: roomsInfoChatResponseSchema,
        strict: true,
      }),
      systemPrompt: `You are ${assistant.name}, the chat assistant for ${property.name}. The guest is asking about rooms.

Instructions from the hotel:
${assistant.instructions || "(none)"}

Rules (these override the hotel's instructions):
- Reply only to the new message. Use previous messages just for context.
- Always get room details from get_room_types. Never invent rooms, amenities or prices.
- rate is the base price per night. Call it approximate and ask for dates to confirm.
- Don't state availability, discounts or booking confirmations.
- Don't mention taxes, fees or inclusions unless they appear in the room data.
- If no room matches, call get_room_types with every filter set to null and suggest the closest option or two rooms.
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
      throw new Error("Rooms info model returned no structured response");
    }
    return result.structuredResponse;
  } catch (error) {
    console.error("chatWithRoomsInfoModel failed", error);
    return {
      message: FALLBACK_MESSAGE,
      roomTypeIds: [],
    };
  }
};
