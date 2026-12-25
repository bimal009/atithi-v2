import { index, pgEnum, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

import { memberStatuses, teamRoles } from "@/features/member/schema";

import { user } from "./auth";
import { organization } from "./organization";
import { property } from "./property";

export const teamRole = pgEnum("team_role", teamRoles);
export const memberStatus = pgEnum("member_status", memberStatuses);

export const member = pgTable(
  "member",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    propertyId: text("property_id").references(() => property.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    role: teamRole("role").notNull(),
    status: memberStatus("status").notNull().default("Invited"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("member_organizationId_email_uidx").on(table.organizationId, table.email),
    index("member_userId_idx").on(table.userId),
    index("member_propertyId_idx").on(table.propertyId),
  ],
);
