import { AIMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { GenericChatResponse, genericChatResponseSchema } from "./type";

const genericModel = new ChatOpenAI({
  model: "openrouter/free",
  temperature: 0,
  apiKey: process.env.OPENROUTER_API_KEY,
  configuration: { baseURL: "https://openrouter.ai/api/v1" },
  timeout: 10_000,
  maxRetries: 1,
}).withStructuredOutput(genericChatResponseSchema, {
  method: "functionCalling",
});

export const chatWithGenericModel = async (
  message: string,
): Promise<GenericChatResponse> => {
  try {
    const result = await genericModel.invoke(
      [
        [
          "system",
          "Classify a hotel guest message. It may be English, Nepali, Hindi, Romanized Nepali or Romanized Hindi.",
        ],
        ["human", message],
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
    console.error("chatWithGenericModel failed", error);
    return {
      message: "I'm sorry,Someone from our team will get back to you soon.",
    };
  }
};
