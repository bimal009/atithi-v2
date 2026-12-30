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
  bookingEngine: jsonb("booking_engine").$type<BookingEngineValues>(),
  seo: jsonb("seo").$type<SeoValues>(),
  publishedAt: timestamp("published_at"),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const websiteContent = pgTable("website_content", {
  propertyId: text("property_id")
    .primaryKey()
    .references(() => property.id, { onDelete: "cascade" }),
  colors: jsonb("colors").$type<WebsiteFormValues["colors"]>().notNull(),
  menu: jsonb("menu").$type<WebsiteFormValues["menu"]>().notNull(),
  hero: jsonb("hero").$type<WebsiteFormValues["hero"]>().notNull(),
  rooms: jsonb("rooms").$type<WebsiteFormValues["rooms"]>().notNull(),
  about: jsonb("about").$type<WebsiteFormValues["about"]>().notNull(),
  amenities: jsonb("amenities")
    .$type<WebsiteFormValues["amenities"]>()
    .notNull()
    .default({ visible: true, heading: "Everything you need for your stay" }),
  venues: jsonb("venues")
    .$type<WebsiteFormValues["venues"]>()
    .notNull()
    .default({ visible: true, heading: "Celebrations and gatherings" }),
  info: jsonb("info")
    .$type<WebsiteFormValues["info"]>()
    .notNull()
    .default({ visible: true, heading: "Good to know", items: [] }),
  gallery: jsonb("gallery").$type<WebsiteFormValues["gallery"]>().notNull(),
  reviews: jsonb("reviews").$type<WebsiteFormValues["reviews"]>().notNull(),
  brand: jsonb("brand")
    .$type<WebsiteFormValues["brand"]>()
    .notNull()
    .default({ logoId: null, show: "both" }),
  contact: jsonb("contact")
    .$type<WebsiteFormValues["contact"]>()
    .notNull()
    .default({ phone: "", whatsapp: "", email: "", address: "", map: "" }),
  social: jsonb("social")
    .$type<WebsiteFormValues["social"]>()
    .notNull()
    .default({ facebook: "", instagram: "", tiktok: "" }),
  closing: jsonb("closing").$type<WebsiteFormValues["closing"]>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
