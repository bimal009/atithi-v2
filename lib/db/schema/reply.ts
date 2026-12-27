import { index, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

import { property } from "./property";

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
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("messageTemplate_propertyId_idx").on(table.propertyId)],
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
