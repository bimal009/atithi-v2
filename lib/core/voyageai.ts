import "server-only";

import { z } from "zod";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

import { trackEmbedding } from "@/lib/posthog";

const EMBEDDING_MODEL = "voyage-4-lite";

const embedTextSchema = z.object({
  propertyId: z.string(),
  type: z.enum(["document", "query"]),
  texts: z.array(z.string().min(1)).min(1).max(1000),
});

export const embedText = async (
  input: z.infer<typeof embedTextSchema>,
): Promise<number[][]> => {
  const { propertyId, type, texts } = embedTextSchema.parse(input);
  const startedAt = Date.now();

  const res = await fetch("https://api.voyageai.com/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: EMBEDDING_MODEL,
      input: texts,
      input_type: type,
      output_dimension: 1024,
    }),
  });

  if (!res.ok) {
    throw new Error(`Voyage ${res.status}: ${await res.text()}`);
  }

  const { data, usage } = (await res.json()) as {
    data: { embedding: number[] }[];
    usage: { total_tokens: number };
  };
  trackEmbedding(propertyId, EMBEDDING_MODEL, usage.total_tokens, startedAt);
  return data.map((item) => item.embedding);
};

export const chunkSchema = z.object({
  index: z.int(),
  text: z.string(),
});

type Chunk = z.infer<typeof chunkSchema>;

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1500,
  chunkOverlap: 200,
  separators: ["\n\n", "\n", "। ", ". ", " ", ""],
});

export const chunkText = async (text: string): Promise<Chunk[]> => {
  const chunks = await splitter.splitText(text);
  return chunks.map((text, index) => ({ index, text }));
};
