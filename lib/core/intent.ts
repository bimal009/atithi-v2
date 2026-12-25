import { ChatOpenAI } from "@langchain/openai";
import { resultSchema } from "./types";

const intentModel = new ChatOpenAI({
  model: "meta/muse-ember-1.1:free",
  temperature: 0,
  apiKey: process.env.OPENROUTER_API_KEY,
  configuration: { baseURL: "https://openrouter.ai/api/v1" },
}).withStructuredOutput(resultSchema, { method: "functionCalling" });



export const getIntent=async(message:string)=>{
const result = await intentModel.invoke([
  ["system", "Classify a hotel guest message. It may be English, Nepali or Romanized Nepali."],
  ["human",message ],
]);
}