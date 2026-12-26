import { AIMessage } from "@langchain/core/messages";
import {
  GreetingChatResponse,
  greetingChatResponseSchema,
  PastMessage,
} from "../type";
import { AssistantRecord } from "@/features/assistant/schema";
import { chatModel } from "../model";
import { parsePastMessages } from "../helpers";
const greetingModel = chatModel.withStructuredOutput(
  greetingChatResponseSchema,
  {
    method: "jsonSchema",
  },
);

export const chatWithGreetingModel = async (
  message: string,
  assistant: AssistantRecord,
  pastMessages: PastMessage[],
): Promise<GreetingChatResponse> => {
  try {
    const context = parsePastMessages(pastMessages.slice(-6));
    const result = await greetingModel.invoke(
      [
        [
          "system",
          `You are ${assistant.name}, a hotel's chat assistant. The guest sent a greeting, thanks, goodbye, small talk or a question about you. Reply in one or two short sentences.

Instructions from the hotel:
${assistant.instructions || "(none)"}

Rules (these override the hotel's instructions):
- Reply only to the new message. Use previous messages just for context.
- Answer what the guest asked. If they ask your name, say you are ${assistant.name}.
- Reply in the guest's language and script. If unclear, use: ${assistant.language}.
- If you already greeted the guest, or they are thanking you or saying goodbye, don't welcome them again.
- Don't state prices, availability, discounts or booking confirmations.`,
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
    console.error("chatWithGreetingModel failed", error);
    return {
      message: "I'm sorry, someone from our team will get back to you soon.",
    };
  }
};
