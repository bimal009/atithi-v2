import { cosineDistance, eq } from "drizzle-orm";

import type { KnowledgeFormValues } from "@/features/assistant/knowledge";
import { chunkText, embedText } from "@/lib/core/voyageai";
import { db } from "@/lib/db/db";
import { knowledge, knowledgeChunk } from "@/lib/db/schema";

// Saves the text and its searchable pieces together. Without an id it creates one.
export const saveKnowledge = async (
  propertyId: string,
  values: KnowledgeFormValues,
  knowledgeId?: string,
) => {
  const chunks = await chunkText(values.content);
  const embeddings = await embedText({
    propertyId,
    type: "document",
    // The title gives each piece its subject.
    texts: chunks.map((chunk) => `${values.title}\n${chunk.text}`),
  });

  return db.transaction(async (tx) => {
    const [row] = knowledgeId
      ? await tx
          .update(knowledge)
          .set(values)
          .where(eq(knowledge.id, knowledgeId))
          .returning()
      : await tx
          .insert(knowledge)
          .values({ ...values, propertyId })
          .returning();
    await tx
      .delete(knowledgeChunk)
      .where(eq(knowledgeChunk.knowledgeId, row.id));
    await tx.insert(knowledgeChunk).values(
      chunks.map((chunk, index) => ({
        propertyId,
        knowledgeId: row.id,
        source: values.title,
        chunkIndex: chunk.index,
        content: chunk.text,
        embedding: embeddings[index],
      })),
    );
    return row;
  });
};

export const searchKnowledge = async (propertyId: string, query: string) => {
  const [embedding] = await embedText({
    propertyId,
    type: "query",
    texts: [query],
  });
  return db
    .select({ source: knowledgeChunk.source, content: knowledgeChunk.content })
    .from(knowledgeChunk)
    .where(eq(knowledgeChunk.propertyId, propertyId))
    .orderBy(cosineDistance(knowledgeChunk.embedding, embedding))
    .limit(5);
};
