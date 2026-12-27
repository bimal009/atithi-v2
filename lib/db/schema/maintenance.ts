import { index, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { issueStatuses, priorities } from "@/features/maintenance/schema";

import { property } from "./property";

export const issuePriorityEnum = pgEnum("issue_priority", priorities);
export const issueStatusEnum = pgEnum("issue_status", issueStatuses);

export const maintenanceIssue = pgTable(
  "maintenance_issue",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => `MT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    place: text("place").notNull(),
    priority: issuePriorityEnum("priority").notNull().default("Normal"),
    description: text("description").notNull().default(""),
    assignee: text("assignee").notNull().default(""),
    status: issueStatusEnum("status").notNull().default("Open"),
    reportedBy: text("reported_by").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("maintenanceIssue_propertyId_idx").on(table.propertyId)],
);
