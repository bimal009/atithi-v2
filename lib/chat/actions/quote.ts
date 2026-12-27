import {
  guestCharge,
  nightlyPrices,
  planProblem,
  stayNights,
  stayTotals,
} from "@/features/rates/pricing";
import { db } from "@/lib/db/db";
import { todayDate } from "@/lib/format";

export const getQuote = async (
  propertyId: string,
  checkIn: string,
  checkOut: string,
  roomTypeId: string,
  ratePlanId: string | null,
  adults: number,
  children: number,
) => {
  const today = todayDate();
  const nights = stayNights(checkIn, checkOut).length;
  if (checkIn < today || !nights || nights > 90) {
    return "Those dates cannot be booked. Ask the guest for the dates again.";
  }

  const type = await db.query.roomType.findFirst({
    where: { id: roomTypeId, propertyId },
    with: { ratePlans: { with: { ratePlan: true } } },
  });
  if (!type) return "Room type not found. Use an ID from get_room_types.";
  if (adults + children > type.maxGuests) {
    return `${type.name} sleeps ${type.maxGuests}.`;
  }

  const link = type.ratePlans.find((item) => item.ratePlanId === ratePlanId);
  if (ratePlanId) {
    if (!link || !link.ratePlan.active) return "Rate plan not found.";
    const problem = planProblem(link.ratePlan, checkIn, checkOut, today);
    if (problem) return `${link.ratePlan.name}: ${problem}.`;
  }

  const datePrices = await db.query.roomTypePrice.findMany({
    where: { roomTypeId: type.id, date: { gte: checkIn, lt: checkOut } },
  });
  const prices = nightlyPrices({
    checkIn,
    checkOut,
    basePrice: type.basePrice,
    datePrices,
    plan: link?.ratePlan,
    roomExtra: link?.extraPerNight,
    extraGuests: guestCharge(type, adults, children),
  });

  return {
    roomType: type.name,
    ratePlan: link?.ratePlan.name ?? null,
    nights,
    ...stayTotals(prices, link?.ratePlan.taxIncluded ?? false),
  };
};
