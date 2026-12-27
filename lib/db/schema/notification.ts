import { index, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { notificationKinds } from "@/features/notifications/schema";

import { property } from "./property";

export const notificationKindEnum = pgEnum(
  "notification_kind",
  notificationKinds,
);

export const notification = pgTable(
  "notification",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    kind: notificationKindEnum("kind").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    href: text("href").notNull(),
    readAt: timestamp("read_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("notification_propertyId_idx").on(table.propertyId, table.createdAt),
  ],
);
