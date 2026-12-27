import { sql } from "drizzle-orm";
import { check, index, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

import { CREDIT_KIND } from "@/features/plans/schema";

import { user } from "./auth";
import { organization } from "./organization";

export const creditKindEnum = pgEnum("credit_kind", CREDIT_KIND.enum);

// Credits a hotel received. What is left is amount minus used, until they expire.
export const credit = pgTable(
  "credit",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    kind: creditKindEnum("kind").notNull(),
    amount: integer("amount").notNull(),
    used: integer("used").notNull().default(0),
    note: text("note"),
    // The admin who added a top-up.
    addedBy: text("added_by").references(() => user.id, { onDelete: "set null" }),
    startsAt: timestamp("starts_at", { withTimezone: true }).defaultNow().notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("credit_organization_idx").on(table.organizationId, table.expiresAt),
    // A month's plan credits are given once.
    uniqueIndex("credit_plan_month_uidx")
      .on(table.organizationId, table.startsAt)
      .where(sql`${table.kind} = 'plan'`),
    check("credit_used_check", sql`${table.used} between 0 and ${table.amount}`),
  ],
);
