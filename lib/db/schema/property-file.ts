import { index, pgTable, primaryKey, text } from "drizzle-orm/pg-core";

import { file } from "./file";
import { property } from "./property";

export const propertyFile = pgTable(
  "property_file",
  {
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    fileId: text("file_id")
      .notNull()
      .references(() => file.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.propertyId, table.fileId] }),
    index("property_file_fileId_idx").on(table.fileId),
  ],
);
