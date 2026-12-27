import { index, integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { CREDIT_USE } from "@/features/plans/schema";

import { conversation } from "./conversation";
import { organization } from "./organization";
import { property } from "./property";

export const creditUseEnum = pgEnum("credit_use", CREDIT_USE.enum);

export const creditUsage = pgTable(
  "credit_usage",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    propertyId: text("property_id").references(() => property.id, { onDelete: "set null" }),
    conversationId: uuid("conversation_id").references(() => conversation.id, { onDelete: "set null" }),
    use: creditUseEnum("use").notNull(),
    credits: integer("credits").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("credit_usage_organization_idx").on(table.organizationId, table.createdAt)],
);
