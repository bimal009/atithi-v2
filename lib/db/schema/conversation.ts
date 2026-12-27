import {
  type AnyPgColumn,
  boolean,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import {
  CHAT_INTENT,
  CHAT_TYPE,
  CONVERSATION_CHANNEL,
  CONVERSATION_STATUS,
  HANDLED_BY,
  MESSAGE_ROLE,
  MESSAGE_STATUS,
  MESSAGE_TYPE,
} from "@/lib/core/types";

import { integration } from "./integration";
import { member } from "./member";
import { property } from "./property";

export const conversationChannel = pgEnum(
  "conversation_channel",
  CONVERSATION_CHANNEL.enum,
);
export const conversationStatus = pgEnum(
  "conversation_status",
  CONVERSATION_STATUS.enum,
);
export const chatIntent = pgEnum("chat_intent", CHAT_INTENT.enum);
export const chatType = pgEnum("chat_type", CHAT_TYPE.enum);
export const handledBy = pgEnum("handled_by", HANDLED_BY.enum);
export const messageRole = pgEnum("message_role", MESSAGE_ROLE.enum);
export const messageType = pgEnum("message_type", MESSAGE_TYPE.enum);
export const messageStatus = pgEnum("message_status", MESSAGE_STATUS.enum);

export const conversation = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    channel: conversationChannel("channel").notNull().default("website"),
    integrationId: uuid("integration_id").references(() => integration.id, {
      onDelete: "set null",
    }),
    externalContactId: text("external_contact_id").notNull(),
    contactName: text("contact_name"),
    status: conversationStatus("status").notNull().default("waiting"),
    chatType: chatType("chat_type").notNull().default("general"),
    handledBy: handledBy("handled_by").notNull().default("bot"),
    assignedMemberId: text("assigned_member_id").references(() => member.id, {
      onDelete: "set null",
    }),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("conversations_property_contact_uq").on(
      table.propertyId,
      table.channel,
      table.externalContactId,
    ),
    index("conversations_inbox_idx").on(
      table.propertyId,
      table.lastMessageAt.desc(),
    ),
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
    type: messageType("type").notNull().default("text"),
    content: text("content").notNull(),
    // What a photo shows or a voice message says, so the assistant can read it.
    transcript: text("transcript"),
    status: messageStatus("status").notNull().default("pending"),
    isRead: boolean("is_read").notNull().default(false),
    replyToId: uuid("reply_to_id").references((): AnyPgColumn => message.id, {
      onDelete: "set null",
    }),
    intent: chatIntent("intent"),
    externalMessageId: text("external_message_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("messages_conversation_external_uq").on(
      table.conversationId,
      table.externalMessageId,
    ),
    index("messages_conversation_idx").on(
      table.conversationId,
      table.createdAt,
    ),
  ],
);
