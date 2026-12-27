import "server-only";

import { ChatOpenAI } from "@langchain/openai";

export const chatModel = new ChatOpenAI({
  model: "muse-ember-1.1",

  temperature: 0,
  apiKey: process.env.MUSE_API_KEY,
  timeout: 30_000,
  maxRetries: 1,
  modelKwargs: { reasoning_effort: "low" },
  configuration: {
    baseURL: "https://api.meta.ai/v1",
    fetch: async (url, init) => {
      const res = await fetch(url, init);
      if (!res.ok) return res;

      const body = await res.json();
      for (const { message } of body.choices) {
        if (message.tool_calls?.length) message.content = null;
      }
      return Response.json(body);
    },
  },
});
