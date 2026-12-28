import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core";

import { organizationSizes } from "@/features/organization/schema";

import { user } from "./auth";

export const organizationSizeEnum = pgEnum("organization_size", organizationSizes);

export const organization = pgTable(
  "organization",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    panNumber: text("pan_number").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    propertyCount: organizationSizeEnum("property_count").notNull(),
    address: text("address"),
    // Set by our admin. Without it, and without a paid plan, the hotel is blocked.
    trialStartsAt: timestamp("trial_starts_at"),
    trialEndsAt: timestamp("trial_ends_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("organization_ownerId_uidx").on(table.ownerId),
    uniqueIndex("organization_pan_uidx").on(table.panNumber),
    index("organization_email_idx").on(table.email),
  ],
);
