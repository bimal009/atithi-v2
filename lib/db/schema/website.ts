import { jsonb, pgTable, text, timestamp, pgEnum } from "drizzle-orm/pg-core";

import {
  templateIds,
  type BookingEngineValues,
  type SeoValues,
  type WebsiteFormValues,
} from "@/features/website/schema";

import { property } from "./property";

export const websiteTemplateEnum = pgEnum("website_template", templateIds);

export const website = pgTable("website", {
  propertyId: text("property_id")
    .primaryKey()
    .references(() => property.id, { onDelete: "cascade" }),
  template: websiteTemplateEnum("template").notNull().default("haven"),
  content: jsonb("content").$type<WebsiteFormValues>(),
  bookingEngine: jsonb("booking_engine").$type<BookingEngineValues>(),
  seo: jsonb("seo").$type<SeoValues>(),
  publishedAt: timestamp("published_at"),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
