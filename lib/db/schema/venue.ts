import {
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core";

import { occasions, priceUnits, slots } from "@/features/venues/schema";

import { file } from "./file";
import { property } from "./property";

export const priceUnitEnum = pgEnum("price_unit", priceUnits);

export const occasionEnum = pgEnum("occasion", occasions);
export const venueSlotEnum = pgEnum("venue_slot", slots);

export const venue = pgTable(
  "venue",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    capacity: integer("capacity").notNull(),
    price: integer("price").notNull(),
    priceUnit: priceUnitEnum("price_unit").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("venue_propertyId_idx").on(table.propertyId),
    uniqueIndex("venue_propertyId_name_uidx").on(table.propertyId, table.name),
  ],
);

export const venueImage = pgTable(
  "venue_image",
  {
    venueId: text("venue_id")
      .notNull()
      .references(() => venue.id, { onDelete: "cascade" }),
    fileId: text("file_id")
      .notNull()
      .references(() => file.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.venueId, table.fileId] }),
    index("venueImage_fileId_idx").on(table.fileId),
  ],
);

export const venueBooking = pgTable(
  "venue_booking",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => `VB-${crypto.randomUUID().slice(0, 8).toUpperCase()}`),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    venueId: text("venue_id")
      .notNull()
      .references(() => venue.id, { onDelete: "cascade" }),
    customer: text("customer").notNull(),
    phone: text("phone").notNull(),
    occasion: occasionEnum("occasion").notNull(),
    date: date("date", { mode: "string" }).notNull(),
    slot: venueSlotEnum("slot").notNull(),
    guests: integer("guests").notNull(),
    hours: integer("hours"),
    // Priced when booked, so a later price change does not move old bookings.
    total: integer("total").notNull(),
    advance: integer("advance").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("venueBooking_propertyId_date_idx").on(table.propertyId, table.date),
    index("venueBooking_venueId_date_idx").on(table.venueId, table.date),
  ],
);
