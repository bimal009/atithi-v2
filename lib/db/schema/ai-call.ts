import { bigserial, index, integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { AI_CALL_KIND, AI_CALL_STATUS } from "@/lib/core/types";

import { chatIntent, message } from "./conversation";
import { property } from "./property";

export const aiCallKind = pgEnum("ai_call_kind", AI_CALL_KIND.enum);
export const aiCallStatus = pgEnum("ai_call_status", AI_CALL_STATUS.enum);

export const aiCall = pgTable(
  "ai_calls",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    messageId: uuid("message_id").references(() => message.id, { onDelete: "set null" }),
    kind: aiCallKind("kind").notNull(),
    model: text("model").notNull(),
    inputTokens: integer("input_tokens"),
    outputTokens: integer("output_tokens"),
    latencyMs: integer("latency_ms"),
    status: aiCallStatus("status").notNull(),
    error: text("error"),
    intent: chatIntent("intent"),
    chatType: text("chat_type"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("ai_calls_property_created_idx").on(table.propertyId, table.createdAt)],
);
