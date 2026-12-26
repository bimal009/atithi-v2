import { ChatOpenAI } from "@langchain/openai";

export const chatModel = new ChatOpenAI({
  model: "muse-ember-1.1",
  temperature: 0,
  apiKey: process.env.MUSE_API_KEY,
  configuration: { baseURL: "https://api.meta.ai/v1" },
  timeout: 10_000,
  maxRetries: 1,
});
