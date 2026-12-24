import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { amenities, bedTypes } from "@/features/room-type/schema";

import { file } from "./file";
import { property } from "./property";

export const roomType = pgTable(
  "room_type",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    code: text("code").notNull(),
    description: text("description"),
    coverFileId: text("cover_file_id").references(() => file.id, {
      onDelete: "set null",
    }),
    bed: text("bed", {
      enum: bedTypes,
    }).notNull(),
    size: integer("size").notNull(),
    adults: integer("adults").notNull(),
    maxGuests: integer("max_guests").notNull(),
    rate: integer("rate").notNull(),
    extraAdult: integer("extra_adult").notNull(),
    child: integer("child").notNull(),
    amenities: text("amenities", {
      enum: amenities,
    })
      .array()
      .notNull()
      .default([]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("roomType_propertyId_idx").on(table.propertyId),
    uniqueIndex("roomType_propertyId_code_uidx").on(table.propertyId, table.code),
    uniqueIndex("roomType_propertyId_name_uidx").on(table.propertyId, table.name),
  ],
);
