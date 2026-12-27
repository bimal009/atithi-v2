import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core";

import { nationalities } from "@/features/reservations/schema";

import { property } from "./property";

export const nationalityEnum = pgEnum("nationality", nationalities);

export const guest = pgTable(
  "guest",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull().default(""),
    nationality: nationalityEnum("nationality").notNull(),
    vip: boolean("vip").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("guest_propertyId_phone_uidx").on(table.propertyId, table.phone)],
);

export const guestNote = pgTable(
  "guest_note",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    guestId: text("guest_id")
      .notNull()
      .references(() => guest.id, { onDelete: "cascade" }),
    // The name is copied, so the note still says who wrote it after they leave.
    author: text("author").notNull(),
    text: text("text").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("guestNote_guestId_idx").on(table.guestId)],
);
