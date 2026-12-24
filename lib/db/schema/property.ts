import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import {
  propertyStatuses,
  propertyTypes,
  provinces,
  propertyAmenities,
} from "@/features/properties/schema";

import { file } from "./file";
import { organization } from "./organization";

export const property = pgTable(
  "property",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    type: text("type", {
      enum: propertyTypes,
    }).notNull(),
    description: text("description"),
    coverFileId: text("cover_file_id").references(() => file.id, {
      onDelete: "set null",
    }),
    address: text("address").notNull(),
    province: text("province", {
      enum: provinces,
    }).notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    status: text("status", {
      enum: propertyStatuses,
    })
      .notNull()
      .default("Setup"),
    amenities: text("amenities", {
      enum: propertyAmenities,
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
    index("property_organizationId_idx").on(table.organizationId),
    uniqueIndex("property_organizationId_name_uidx").on(
      table.organizationId,
      table.name,
    ),
  ],
);
