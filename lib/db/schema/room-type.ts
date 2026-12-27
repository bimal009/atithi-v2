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

import { amenities, bedTypes } from "@/features/room-type/schema";

import { file } from "./file";
import { property } from "./property";

export const bedTypeEnum = pgEnum("bed_type", bedTypes);
export const roomAmenityEnum = pgEnum("room_amenity", amenities);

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
    bed: bedTypeEnum("bed").notNull(),
    sizeSqM: integer("size_sq_m").notNull(),
    adults: integer("adults").notNull(),
    maxGuests: integer("max_guests").notNull(),
    maxChildren: integer("max_children").notNull().default(0),
    basePrice: integer("base_price").notNull(),
    extraAdultPrice: integer("extra_adult_price").notNull(),
    childPrice: integer("child_price").notNull(),
    amenities: roomAmenityEnum("amenities")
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

export const roomTypeImage = pgTable(
  "room_type_image",
  {
    roomTypeId: text("room_type_id")
      .notNull()
      .references(() => roomType.id, { onDelete: "cascade" }),
    fileId: text("file_id")
      .notNull()
      .references(() => file.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.roomTypeId, table.fileId] }),
    index("roomTypeImage_fileId_idx").on(table.fileId),
  ],
);

export const roomTypePrice = pgTable(
  "room_type_price",
  {
    roomTypeId: text("room_type_id")
      .notNull()
      .references(() => roomType.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    price: integer("price").notNull(),
  },
  (table) => [primaryKey({ columns: [table.roomTypeId, table.date] })],
);
