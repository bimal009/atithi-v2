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
import { todayDate } from "@/lib/format";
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
Today is ${todayDate()}.

Instructions from the hotel:
${assistant.instructions || "(none)"}

Rules (these override the hotel's instructions):
- Reply only to the new message. Use previous messages just for context.
- Always get room details from get_room_types. Never invent rooms, amenities, rate plans or prices.
- basePrice is the price per night. Call it approximate.
- You can't see availability. Never say a room is free or full. If the guest asks, ask for the check-in and check-out dates.
- Mention breakfast or other meals only from a room type's rate plans. Don't state a rate plan price unless it's in the data, or promise a plan applies to the guest's dates.
- Don't state discounts or booking confirmations.
- Don't mention taxes or fees unless they appear in the data.
- If no room matches, call get_room_types with every filter set to null and suggest one or two options.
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
