import {
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  pgEnum,
  uuid,
} from "drizzle-orm/pg-core";

import {
  bookingSources,
  paymentMethods,
  reservationStatuses,
} from "@/features/reservations/schema";

import { conversation } from "./conversation";
import { guest } from "./guest";
import { property } from "./property";
import { room } from "./room";
import { roomType } from "./room-type";

export const bookingSourceEnum = pgEnum("booking_source", bookingSources);
export const reservationStatusEnum = pgEnum("reservation_status", reservationStatuses);
export const paymentMethodEnum = pgEnum("payment_method", paymentMethods);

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
    // The chat it was booked in, so the assistant can find it again.
    conversationId: uuid("conversation_id").references(() => conversation.id, { onDelete: "set null" }),
    checkIn: date("check_in", { mode: "string" }).notNull(),
    checkOut: date("check_out", { mode: "string" }).notNull(),
    adults: integer("adults").notNull(),
    children: integer("children").notNull().default(0),
    source: bookingSourceEnum("source").notNull(),
    status: reservationStatusEnum("status").notNull().default("Confirmed"),
    ratePlanName: text("rate_plan_name"),
    nightlyPrices: jsonb("nightly_prices").$type<{ date: string; price: number }[]>().notNull(),
    serviceCharge: integer("service_charge").notNull(),
    vat: integer("vat").notNull(),
    total: integer("total").notNull(),
    paidAmount: integer("paid_amount").notNull().default(0),
    note: text("note").notNull().default(""),
    holdExpiresAt: timestamp("hold_expires_at"),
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
    index("reservation_conversationId_idx").on(table.conversationId),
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
    method: paymentMethodEnum("method").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("payment_reservationId_idx").on(table.reservationId)],
);
