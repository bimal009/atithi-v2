import { boolean, index, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import {
  assistantLanguages,
  chatSenders,
  handOverOptions,
} from "@/features/assistant/schema";

import { property } from "./property";

export const assistant = pgTable("assistant", {
  propertyId: text("property_id")
    .primaryKey()
    .references(() => property.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  language: text("language", { enum: assistantLanguages }).notNull(),
  handOverTo: text("hand_over_to", { enum: handOverOptions }).notNull(),
  answerQuestions: boolean("answer_questions").notNull().default(true),
  checkRooms: boolean("check_rooms").notNull().default(true),
  holdRooms: boolean("hold_rooms").notNull().default(false),
  confirmBookings: boolean("confirm_bookings").notNull().default(false),
  offerDiscounts: boolean("offer_discounts").notNull().default(false),
  websiteChat: boolean("website_chat").notNull().default(false),
  instructions: text("instructions").notNull().default(""),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

// One conversation started by a visitor on the website.
export const chat = pgTable(
  "chat",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("chat_propertyId_idx").on(table.propertyId)],
);

export const chatMessage = pgTable(
  "chat_message",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    chatId: text("chat_id")
      .notNull()
      .references(() => chat.id, { onDelete: "cascade" }),
    from: text("from", { enum: chatSenders }).notNull(),
    text: text("text").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("chatMessage_chatId_idx").on(table.chatId)],
);
