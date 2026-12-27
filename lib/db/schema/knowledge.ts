import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  vector,
} from "drizzle-orm/pg-core";

import { property } from "./property";

export const knowledge = pgTable(
  "knowledge",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("knowledge_property_idx").on(table.propertyId)],
);

export const knowledgeChunk = pgTable(
  "knowledge_chunks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    knowledgeId: uuid("knowledge_id")
      .notNull()
      .references(() => knowledge.id, { onDelete: "cascade" }),
    // The title of the entry, sent to the model with the text.
    source: text("source").notNull(),
    chunkIndex: integer("chunk_index").notNull(),
    content: text("content").notNull(),
    embedding: vector("embedding", { dimensions: 1024 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("knowledge_chunks_property_idx").on(table.propertyId),
    index("knowledge_chunks_knowledge_idx").on(table.knowledgeId),
  ],
);
