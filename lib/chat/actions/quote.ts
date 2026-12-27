import { HTTPException } from "hono/http-exception";
import z from "zod";

import {
  guestCharge,
  nightlyPrices,
  planProblem,
  stayNights,
  stayTotals,
} from "@/features/rates/pricing";
import { db } from "@/lib/db/db";
import { todayDate } from "@/lib/format";

export const quoteSchema = z.object({
  checkIn: z.iso.date().describe("Arrival date as yyyy-MM-dd"),
  checkOut: z.iso.date().describe("Leaving date as yyyy-MM-dd"),
  roomTypeId: z.string().describe("Room type ID copied from get_room_types"),
  ratePlanId: z
    .string()
    .nullable()
    .describe("Rate plan ID copied from get_room_types, or null for none"),
  adults: z.int().min(1),
  children: z.int().min(0),
});

export type QuoteFilters = z.infer<typeof quoteSchema>;

export const getQuote = async (propertyId: string, filters: QuoteFilters) => {
  const { checkIn, checkOut, roomTypeId, ratePlanId, adults, children } =
    filters;
  const today = todayDate();

  const nights = stayNights(checkIn, checkOut).length;
  if (checkIn < today || !nights || nights > 90) {
    throw new HTTPException(409, { message: "Those dates cannot be booked." });
  }

  const type = await db.query.roomType.findFirst({
    where: { id: roomTypeId, propertyId },
    with: {
      ratePlans: {
        where: { ratePlanId: ratePlanId ?? "", ratePlan: { active: true } },
        with: { ratePlan: true },
      },
      prices: { where: { date: { gte: checkIn, lt: checkOut } } },
    },
  });
  if (!type) throw new HTTPException(404, { message: "Room type not found." });
  if (adults + children > type.maxGuests) {
    throw new HTTPException(409, {
      message: `${type.name} sleeps ${type.maxGuests}.`,
    });
  }
  if (children > type.maxChildren) {
    throw new HTTPException(409, {
      message: `${type.name} allows ${type.maxChildren} children.`,
    });
  }

  const link = type.ratePlans[0];
  if (ratePlanId) {
    if (!link)
      throw new HTTPException(404, { message: "Rate plan not found." });
    const problem = planProblem(link.ratePlan, checkIn, checkOut, today);
    if (problem) {
      throw new HTTPException(409, {
        message: `${link.ratePlan.name}: ${problem}.`,
      });
    }
  }

  const prices = nightlyPrices({
    checkIn,
    checkOut,
    basePrice: type.basePrice,
    datePrices: type.prices,
    plan: link?.ratePlan,
    roomExtra: link?.extraPerNight,
    extraGuests: guestCharge(type, adults, children),
  });

  return {
    roomType: type.name,
    ratePlan: link?.ratePlan.name ?? null,
    nights,
    nightlyPrices: prices,
    ...stayTotals(prices, link?.ratePlan.taxIncluded ?? false),
  };
};
