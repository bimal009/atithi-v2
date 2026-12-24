import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { organization } from "./organization";

export const file = pgTable(
  "file",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    fileId: text("file_id").notNull().unique(),
    name: text("name").notNull(),
    url: text("url").notNull(),
    filePath: text("file_path").notNull(),
    size: integer("size").notNull(),
    width: integer("width"),
    height: integer("height"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("file_organizationId_idx").on(table.organizationId)],
);
