import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { cancelFees, mealPlans } from "@/features/rates/schema";

import { property } from "./property";
import { roomType } from "./room-type";

export const ratePlan = pgTable(
  "rate_plan",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    propertyId: text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    active: boolean("active").notNull().default(true),
    mealPlan: text("meal_plan", { enum: mealPlans }).notNull().default("EP"),

    // Added to the room price, then the discount is taken off.
    extraPrice: integer("extra_price").notNull().default(0),
    discountPercent: integer("discount_percent").notNull().default(0),
    taxIncluded: boolean("tax_included").notNull().default(false),

    minNights: integer("min_nights").notNull().default(1),
    maxNights: integer("max_nights"),
    minAdvanceDays: integer("min_advance_days"),
    maxAdvanceDays: integer("max_advance_days"),
    validFrom: date("valid_from", { mode: "string" }),
    validTo: date("valid_to", { mode: "string" }),
    weekdays: integer("weekdays").array(),

    refundable: boolean("refundable").notNull().default(true),
    freeCancelHours: integer("free_cancel_hours"),
    lateCancelFee: text("late_cancel_fee", { enum: cancelFees })
      .notNull()
      .default("first_night"),
    noShowFee: text("no_show_fee", { enum: cancelFees })
      .notNull()
      .default("first_night"),
    depositPercent: integer("deposit_percent").notNull().default(0),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("ratePlan_propertyId_idx").on(table.propertyId),
    uniqueIndex("ratePlan_propertyId_name_uidx").on(table.propertyId, table.name),
  ],
);

export const ratePlanRoomType = pgTable(
  "rate_plan_room_type",
  {
    ratePlanId: text("rate_plan_id")
      .notNull()
      .references(() => ratePlan.id, { onDelete: "cascade" }),
    roomTypeId: text("room_type_id")
      .notNull()
      .references(() => roomType.id, { onDelete: "cascade" }),
    // A fixed price that replaces the extra and discount.
    price: integer("price"),
  },
  (table) => [
    primaryKey({ columns: [table.ratePlanId, table.roomTypeId] }),
    index("ratePlanRoomType_roomTypeId_idx").on(table.roomTypeId),
  ],
);
