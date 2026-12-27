import { jsonb, pgTable, text } from "drizzle-orm/pg-core";

import type {
  NotificationsValues,
  PoliciesValues,
  SecurityValues,
  StayValues,
  TaxesValues,
} from "@/features/settings/schema";

import { property } from "./property";

export const propertySettings = pgTable("property_settings", {
  propertyId: text("property_id")
    .primaryKey()
    .references(() => property.id, { onDelete: "cascade" }),
  stay: jsonb("stay").$type<StayValues>(),
  policies: jsonb("policies").$type<PoliciesValues>(),
  taxes: jsonb("taxes").$type<TaxesValues>(),
  notifications: jsonb("notifications").$type<NotificationsValues>(),
  security: jsonb("security").$type<SecurityValues>(),
});
