import { sql } from "drizzle-orm";
import { boolean, index, pgEnum, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

import { INTEGRATION_PROVIDER, INTEGRATION_STATUS } from "@/lib/core/types";

import { property } from "./property";

export const integrationProvider = pgEnum("integration_provider", INTEGRATION_PROVIDER.enum);
export const integrationStatus = pgEnum("integration_status", INTEGRATION_STATUS.enum);

export const integration = pgTable(
  "integrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    provider: integrationProvider("provider").notNull(),
    externalAccountId: text("external_account_id").notNull(),
    // Only WhatsApp has one: the business account that owns the phone number.
    parentAccountId: text("parent_account_id"),
    // Only Gmail has one: the last mailbox change that was read.
    syncCursor: text("sync_cursor"),
    // The Page or account name, shown on the Integrations page.
    accountName: text("account_name"),
    accessToken: text("access_token").notNull(),
    refreshToken: text("refresh_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scopes: text("scopes").array().notNull().default([]),
    status: integrationStatus("status").notNull().default("active"),
    // True once the provider has agreed to send this account's messages here.
    connected: boolean("connected").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    unique("integrations_provider_account_uq").on(table.provider, table.externalAccountId),
    index("integrations_property_idx").on(table.propertyId),
    index("integrations_expiry_idx")
      .on(table.accessTokenExpiresAt)
      .where(sql`${table.status} = 'active'`),
  ],
);
