import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core";

import {
  propertyStatuses,
  propertyTypes,
  provinces,
  propertyAmenities,
} from "@/features/properties/schema";

import { file } from "./file";
import { organization } from "./organization";

export const propertyTypeEnum = pgEnum("property_type", propertyTypes);
export const provinceEnum = pgEnum("province", provinces);
export const propertyStatusEnum = pgEnum("property_status", propertyStatuses);
export const propertyAmenityEnum = pgEnum("property_amenity", propertyAmenities);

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
    // The public website is at /s/<slug>. It stays when the name changes.
    slug: text("slug").notNull().unique(),
    // Added by hand in Vercel too. Stored without "www.".
    customDomain: text("custom_domain").unique(),
    type: propertyTypeEnum("type").notNull(),
    description: text("description"),
    coverFileId: text("cover_file_id").references(() => file.id, {
      onDelete: "set null",
    }),
    address: text("address").notNull(),
    province: provinceEnum("province").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    status: propertyStatusEnum("status")
      .notNull()
      .default("Setup"),
    amenities: propertyAmenityEnum("amenities")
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
