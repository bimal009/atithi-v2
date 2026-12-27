import {
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core";

import { priceUnits } from "@/features/venues/schema";

import { file } from "./file";
import { property } from "./property";

export const priceUnitEnum = pgEnum("price_unit", priceUnits);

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
