import { z } from "zod";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const embedTextSchema = z.object({
  type: z.enum(["document", "query"]),
  texts: z.array(z.string().min(1)).min(1).max(1000),
});

export const embedText = async (input: z.infer<typeof embedTextSchema>): Promise<number[][]> => {
  const { type, texts } = embedTextSchema.parse(input);

  const res = await fetch("https://api.voyageai.com/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.VOYAGEAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "voyage-4-lite",
      input: texts,
      input_type: type,
      output_dimension: 1024,
    }),
  });

  if (!res.ok) {
    throw new Error(`Voyage ${res.status}: ${await res.text()}`);
  }

  const { data } = (await res.json()) as { data: { embedding: number[] }[] };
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