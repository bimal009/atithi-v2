import { index, integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import {
  BILLING_PERIOD,
  PLAN_ID,
  subscriptionMethods,
  SUBSCRIPTION_STATUS,
} from "@/features/plans/schema";

import { organization } from "./organization";

export const planEnum = pgEnum("plan", PLAN_ID.enum);
export const billingPeriodEnum = pgEnum("billing_period", BILLING_PERIOD.enum);
export const subscriptionStatusEnum = pgEnum("subscription_status", SUBSCRIPTION_STATUS.enum);
export const subscriptionMethodEnum = pgEnum("subscription_method", subscriptionMethods);

export const subscription = pgTable(
  "subscription",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    planId: planEnum("plan_id").notNull(),
    period: billingPeriodEnum("period").notNull(),
    // What was asked for on the day, with VAT, so a later price change does not move it.
    amount: integer("amount").notNull(),
    method: subscriptionMethodEnum("method").notNull(),
    reference: text("reference").notNull(),
    status: subscriptionStatusEnum("status").notNull().default("pending"),
    // Both are set when the payment is approved.
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("subscription_organization_idx").on(table.organizationId, table.createdAt)],
);
