import { index, pgEnum, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

import { templateLanguages } from "@/features/inbox/schema";
import { TEMPLATE_CATEGORY, TEMPLATE_STATUS } from "@/lib/core/types";

import { property } from "./property";

export const templateCategoryEnum = pgEnum("template_category", TEMPLATE_CATEGORY.enum);
export const templateStatusEnum = pgEnum("template_status", TEMPLATE_STATUS.enum);
export const templateLanguageEnum = pgEnum("template_language", templateLanguages);

export const messageTemplate = pgTable(
  "message_template",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    text: text("text").notNull(),
    category: templateCategoryEnum("category").notNull().default("utility"),
    language: templateLanguageEnum("language").notNull().default("English"),
    // Set when it is sent to WhatsApp for approval. An edit clears the status.
    whatsappId: text("whatsapp_id"),
    whatsappName: text("whatsapp_name"),
    whatsappStatus: templateStatusEnum("whatsapp_status"),
    whatsappReason: text("whatsapp_reason"),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("messageTemplate_propertyId_idx").on(table.propertyId),
    index("messageTemplate_whatsappId_idx").on(table.whatsappId),
  ],
);

export const quickReply = pgTable(
  "quick_reply",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    shortcut: text("shortcut").notNull(),
    text: text("text").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("quickReply_propertyId_shortcut_uidx").on(table.propertyId, table.shortcut),
  ],
);
