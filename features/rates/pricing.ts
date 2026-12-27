import {
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  getDay,
  parseISO,
  subDays,
} from "date-fns";

import { SERVICE_CHARGE_RATE, VAT_RATE } from "@/lib/constants";
import type { ratePlan } from "@/lib/db/schema/rate-plan";

type Plan = Pick<
  typeof ratePlan.$inferSelect,
  | "extraPerNight"
  | "discountPercent"
  | "taxIncluded"
  | "minNights"
  | "maxNights"
  | "minAdvanceDays"
  | "maxAdvanceDays"
  | "validFrom"
  | "validTo"
  | "weekdays"
>;

export function stayNights(checkIn: string, checkOut: string) {
  if (checkOut <= checkIn) return [];

  return eachDayOfInterval({
    start: parseISO(checkIn),
    end: subDays(parseISO(checkOut), 1),
  }).map((date) => format(date, "yyyy-MM-dd"));
}

export function guestCharge(
  room: { adults: number; extraAdultPrice: number; childPrice: number },
  adults: number,
  children: number,
) {
  const extraAdults = Math.max(0, adults - room.adults);

  return extraAdults * room.extraAdultPrice + children * room.childPrice;
}

export function nightlyPrices({
  checkIn,
  checkOut,
  basePrice,
  datePrices,
  plan,
  roomExtra,
  extraGuests,
}: {
  checkIn: string;
  checkOut: string;
  basePrice: number;
  datePrices: { date: string; price: number }[];
  plan?: Plan;
  roomExtra?: number | null;
  extraGuests: number;
}) {
  const prices = new Map(datePrices.map(({ date, price }) => [date, price]));

  return stayNights(checkIn, checkOut).map((date) => {
    const base = prices.get(date) ?? basePrice;

    const price = plan
      ? Math.round(
          ((base + (roomExtra ?? plan.extraPerNight)) *
            (100 - plan.discountPercent)) /
            100,
        )
      : base;

    return { date, price: price + extraGuests };
  });
}

export function stayTotals(nights: { price: number }[], taxIncluded: boolean) {
  const rooms = nights.reduce((sum, { price }) => sum + price, 0);

  const serviceCharge = taxIncluded
    ? 0
    : Math.round(rooms * SERVICE_CHARGE_RATE);

  const vat = taxIncluded ? 0 : Math.round((rooms + serviceCharge) * VAT_RATE);

  return {
    rooms,
    serviceCharge,
    vat,
    total: rooms + serviceCharge + vat,
  };
}

export function planProblem(
  plan: Plan,
  checkIn: string,
  checkOut: string,
  today: string,
) {
  const nights = stayNights(checkIn, checkOut);

  const daysAhead = differenceInCalendarDays(
    parseISO(checkIn),
    parseISO(today),
  );

  if (nights.length < plan.minNights)
    return `Needs at least ${plan.minNights} nights`;

  if (plan.maxNights !== null && nights.length > plan.maxNights)
    return `At most ${plan.maxNights} nights`;

  if (plan.minAdvanceDays !== null && daysAhead < plan.minAdvanceDays)
    return `Book ${plan.minAdvanceDays} days ahead`;

  if (plan.maxAdvanceDays !== null && daysAhead > plan.maxAdvanceDays)
    return `Opens ${plan.maxAdvanceDays} days before arrival`;

  const outsideDates = nights.some(
    (date) =>
      (plan.validFrom && date < plan.validFrom) ||
      (plan.validTo && date > plan.validTo),
  );

  if (outsideDates) return "Not on sale for these dates";

  const invalidWeekdays = nights.some(
    (date) =>
      plan.weekdays?.length && !plan.weekdays.includes(getDay(parseISO(date))),
  );

  if (invalidWeekdays) return "Not sold on some of these days";

  return null;
}
