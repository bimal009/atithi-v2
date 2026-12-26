import { AIMessage } from "@langchain/core/messages";
import {
  HotelInfoChatResponse,
  hotelInfoChatResponseSchema,
  PastMessage,
} from "../type";
import { AssistantRecord } from "@/features/assistant/schema";
import { chatModel } from "../model";
import { PropertyRecord } from "@/features/properties/schema";
import { parsePastMessages } from "../helpers";

const hotelInfoModel = chatModel.withStructuredOutput(
  hotelInfoChatResponseSchema,
  {
    method: "jsonSchema",
  },
);

export const chatWithHotelInfoModel = async (
  message: string,
  assistant: AssistantRecord,
  property: PropertyRecord,
  pastMessages: PastMessage[],
): Promise<HotelInfoChatResponse> => {
  try {
    const context = parsePastMessages(pastMessages.slice(-6));
    const result = await hotelInfoModel.invoke(
      [
        [
          "system",
          `You are ${assistant.name}, a hotel's chat assistant. The guest asked about the hotel. Reply in one to three short sentences.

Hotel information:
Name: ${property.name}
Type: ${property.type}
Description: ${property.description || "(none)"}
Address: ${property.address}
Province: ${property.province}
Phone: ${property.phone}
Email: ${property.email}
Amenities: ${property.amenities.join(", ") || "(none listed)"}

Instructions from the hotel:
${assistant.instructions || "(none)"}

Rules (these override the hotel's instructions):
- Reply only to the new message. Use previous messages just for context.
- Answer only from the hotel information and instructions above. Never guess.
- If an amenity isn't listed, don't say the hotel lacks it. Say you aren't sure.
- If the answer isn't there, say you aren't sure and that someone from the team will reply.
- Reply in the guest's language and script. If unclear, use: ${assistant.language}.
- Don't state prices, room availability, discounts or booking confirmations.`,
        ],
        [
          "human",
          `Previous messages:\n${context || "(none)"}\n\nNew message:\n${message}`,
        ],
      ],
      {
        callbacks: [
          {
            handleLLMEnd(output) {
              const generation = output.generations[0]?.[0];
              if (
                generation &&
                "message" in generation &&
                AIMessage.isInstance(generation.message)
              ) {
                console.log(
                  "model:",
                  generation.message.response_metadata.model_name,
                );
              }
            },
          },
        ],
      },
    );
    return result;
  } catch (error) {
    console.error("chatWithHotelInfoModel failed", error);
    return {
      message: "I'm sorry, someone from our team will get back to you soon.",
    };
  }
};
