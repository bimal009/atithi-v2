import { index, pgTable, primaryKey, text } from "drizzle-orm/pg-core";

import { member } from "./member";
import { property } from "./property";

export const memberProperty = pgTable(
  "member_property",
  {
    memberId: text("member_id")
      .notNull()
      .references(() => member.id, { onDelete: "cascade" }),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.memberId, table.propertyId] }),
    index("member_property_property_idx").on(table.propertyId),
  ],
);
