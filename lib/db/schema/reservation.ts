import {
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import {
  bookingSources,
  paymentMethods,
  reservationStatuses,
} from "@/features/reservations/schema";

import { guest } from "./guest";
import { property } from "./property";
import { room } from "./room";
import { roomType } from "./room-type";

export const reservation = pgTable(
  "reservation",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => `HA-${crypto.randomUUID().slice(0, 8).toUpperCase()}`),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    guestId: text("guest_id")
      .notNull()
      .references(() => guest.id, { onDelete: "cascade" }),
    roomTypeId: text("room_type_id")
      .notNull()
      .references(() => roomType.id),
    roomId: text("room_id")
      .notNull()
      .references(() => room.id),
    checkIn: date("check_in", { mode: "string" }).notNull(),
    checkOut: date("check_out", { mode: "string" }).notNull(),
    adults: integer("adults").notNull(),
    children: integer("children").notNull().default(0),
    source: text("source", { enum: bookingSources }).notNull(),
    status: text("status", { enum: reservationStatuses }).notNull().default("Confirmed"),
    ratePlanName: text("rate_plan_name"),
    nights: jsonb("nights").$type<{ date: string; price: number }[]>().notNull(),
    serviceCharge: integer("service_charge").notNull(),
    vat: integer("vat").notNull(),
    total: integer("total").notNull(),
    paid: integer("paid").notNull().default(0),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("reservation_propertyId_checkIn_idx").on(table.propertyId, table.checkIn),
    index("reservation_roomId_idx").on(table.roomId),
    index("reservation_guestId_idx").on(table.guestId),
  ],
);

export const payment = pgTable(
  "payment",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    reservationId: text("reservation_id")
      .notNull()
      .references(() => reservation.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    method: text("method", { enum: paymentMethods }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("payment_reservationId_idx").on(table.reservationId)],
);
