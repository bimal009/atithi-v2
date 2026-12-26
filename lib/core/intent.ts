import { ChatOpenAI } from "@langchain/openai";
import { ResultSchema, resultSchema } from "./types";

const intentModel = new ChatOpenAI({
  model: "meta/muse-ember-1.1:free",
  temperature: 0,
  apiKey: process.env.OPENROUTER_API_KEY,
  configuration: { baseURL: "https://openrouter.ai/api/v1" },
  timeout: 10_000,
  maxRetries: 1,
}).withStructuredOutput(resultSchema, { method: "functionCalling" });

const backupModel = new ChatOpenAI({
  model: "openrouter/free",
  temperature: 0,
  apiKey: process.env.OPENROUTER_API_KEY,
  configuration: { baseURL: "https://openrouter.ai/api/v1" },
  timeout: 10_000,
  maxRetries: 1,
}).withStructuredOutput(resultSchema, { method: "functionCalling" });

const model = intentModel.withFallbacks([backupModel]);

export const getIntent = async (message: string): Promise<ResultSchema> => {
  try {
    return await model.invoke([
      [
        "system",
        "Classify a hotel guest message. It may be English, Nepali,Hindi,Romanized Nepali or Romanized Hindi.",
      ],
      ["human", message],
    ]);
  } catch (error) {
    console.error("getIntent failed", error);
    return { intent: "unknown", type: "general" };
  }
};
