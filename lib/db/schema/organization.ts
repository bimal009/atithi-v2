import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import {
  organizationSizeSchema,
  type OrganizationSize,
} from "@/features/organization/schema";

import { user } from "./auth";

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
    pan: text("pan").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    size: text("size", {
      enum: organizationSizeSchema.options as [
        OrganizationSize,
        ...OrganizationSize[],
      ],
    }).notNull(),
    address: text("address"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("organization_ownerId_uidx").on(table.ownerId),
    uniqueIndex("organization_pan_uidx").on(table.pan),
    index("organization_email_idx").on(table.email),
  ],
);
