import { index, pgEnum, pgTable, primaryKey, text } from "drizzle-orm/pg-core";

import { propertyRoles } from "@/features/member/schema";

import { member } from "./member";
import { property } from "./property";

export const propertyRole = pgEnum("property_role", propertyRoles);

export const memberProperty = pgTable(
  "member_property",
  {
    memberId: text("member_id")
      .notNull()
      .references(() => member.id, { onDelete: "cascade" }),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    role: propertyRole("role").notNull().default("Member"),
  },
  (table) => [
    primaryKey({ columns: [table.memberId, table.propertyId] }),
    index("member_property_property_idx").on(table.propertyId),
  ],
);
