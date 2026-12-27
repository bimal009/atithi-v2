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
  pgEnum,
} from "drizzle-orm/pg-core";

import { cancelFees, mealPlans } from "@/features/rates/schema";

import { property } from "./property";
import { roomType } from "./room-type";

export const mealPlanEnum = pgEnum("meal_plan", mealPlans);
export const cancelFeeEnum = pgEnum("cancel_fee", cancelFees);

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
    mealPlan: mealPlanEnum("meal_plan").notNull().default("EP"),

    extraPerNight: integer("extra_per_night").notNull().default(0),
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
    lateCancelFee: cancelFeeEnum("late_cancel_fee")
      .notNull()
      .default("first_night"),
    noShowFee: cancelFeeEnum("no_show_fee").notNull().default("first_night"),
    depositPercent: integer("deposit_percent").notNull().default(0),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("ratePlan_propertyId_idx").on(table.propertyId),
    uniqueIndex("ratePlan_propertyId_name_uidx").on(
      table.propertyId,
      table.name,
    ),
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
    extraPerNight: integer("extra_per_night"),
  },
  (table) => [
    primaryKey({ columns: [table.ratePlanId, table.roomTypeId] }),
    index("ratePlanRoomType_roomTypeId_idx").on(table.roomTypeId),
  ],
);
