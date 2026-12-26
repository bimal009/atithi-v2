import { boolean, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { assistantLanguages } from "@/features/assistant/schema";

import { member } from "./member";
import { property } from "./property";

export const assistantLanguage = pgEnum(
  "assistant_language",
  assistantLanguages,
);

export const assistant = pgTable("assistant", {
  propertyId: text("property_id")
    .primaryKey()
    .references(() => property.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  language: assistantLanguage("language").notNull(),
  handOverMemberId: text("hand_over_member_id").references(() => member.id, {
    onDelete: "set null",
  }),
  enabled: boolean("enabled").notNull().default(true),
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
