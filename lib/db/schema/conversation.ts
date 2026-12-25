import { index, pgEnum, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

import { CHAT_TYPE, CONVERSATION_CHANNEL, HANDLED_BY, MESSAGE_ROLE } from "@/lib/core/types";

import { integration } from "./integration";
import { property } from "./property";

export const conversationChannel = pgEnum("conversation_channel", CONVERSATION_CHANNEL.enum);
export const chatType = pgEnum("chat_type", CHAT_TYPE.enum);
export const handledBy = pgEnum("handled_by", HANDLED_BY.enum);
export const messageRole = pgEnum("message_role", MESSAGE_ROLE.enum);

export const conversation = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    channel: conversationChannel("channel").notNull().default("website"),
    integrationId: uuid("integration_id").references(() => integration.id, { onDelete: "set null" }),
    externalContactId: text("external_contact_id").notNull(),
    chatType: chatType("chat_type").notNull().default("general"),
    handledBy: handledBy("handled_by").notNull().default("bot"),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    unique("conversations_property_contact_uq").on(
      table.propertyId,
      table.channel,
      table.externalContactId,
    ),
    index("conversations_inbox_idx").on(table.propertyId, table.lastMessageAt.desc()),
  ],
);

export const message = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversation.id, { onDelete: "cascade" }),
    role: messageRole("role").notNull(),
    content: text("content").notNull(),
    intent: text("intent"),
    externalMessageId: text("external_message_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    unique("messages_conversation_external_uq").on(table.conversationId, table.externalMessageId),
    index("messages_conversation_idx").on(table.conversationId, table.createdAt),
  ],
);
