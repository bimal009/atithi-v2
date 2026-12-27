import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core";

import { cleaningStatuses, roomStatuses } from "@/features/room/schema";

import { floor } from "./floor";
import { property } from "./property";
import { roomType } from "./room-type";

export const roomStatusEnum = pgEnum("room_status", roomStatuses);
export const cleaningStatusEnum = pgEnum("cleaning_status", cleaningStatuses);

export const room = pgTable(
  "room",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    roomTypeId: text("room_type_id")
      .notNull()
      .references(() => roomType.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    floorId: text("floor_id")
      .notNull()
      .references(() => floor.id),
    status: roomStatusEnum("status")
      .notNull()
      .default("Available"),
    cleaningStatus: cleaningStatusEnum("cleaning_status")
      .notNull()
      .default("Clean"),
    note: text("note"),
    closedUntil: text("closed_until"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("room_propertyId_idx").on(table.propertyId),
    index("room_roomTypeId_idx").on(table.roomTypeId),
    index("room_floorId_idx").on(table.floorId),
    uniqueIndex("room_propertyId_number_uidx").on(
      table.propertyId,
      table.number,
    ),
  ],
);
