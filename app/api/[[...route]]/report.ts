import { differenceInCalendarDays, eachDayOfInterval, endOfMonth, format, parseISO, subDays, subMonths } from "date-fns";
import { Hono } from "hono";

import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { todayDate } from "@/lib/format";

const LEAD_TIMES = [
  { label: "Same day", max: 0 },
  { label: "1 to 7 days", max: 7 },
  { label: "8 to 30 days", max: 30 },
  { label: "31 to 90 days", max: 90 },
  { label: "Over 90 days", max: Infinity },
];

export const reportRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("reports"))
  .get("/property/:propertyId", requireProperty, async (c) => {
    const today = todayDate();
    const iso = (date: Date) => format(date, "yyyy-MM-dd");
    const months = Array.from({ length: 12 }, (_, index) => subMonths(parseISO(`${today.slice(0, 7)}-01`), 11 - index));
    const recent = iso(subDays(parseISO(today), 90));

    const found = await db.query.property.findFirst({
      where: { id: c.get("property").id },
      columns: { id: true },
      with: {
        rooms: { where: { status: { ne: "Out of order" } }, columns: { id: true } },
        reservations: {
          where: {
            status: { in: ["Confirmed", "Checked in", "Checked out"] },
            OR: [{ checkOut: { gt: iso(months[0]) } }, { createdAt: { gte: subDays(new Date(), 90) } }],
          },
          with: { guest: { columns: { nationality: true } } },
        },
      },
    });
    const rooms = found!.rooms.length;
    const stays = found!.reservations;
    const nights = stays.flatMap((stay) =>
      stay.nightlyPrices.map((night) => ({ ...night, id: stay.id, country: stay.guest.nationality })),
    );
    const booked = stays.filter((stay) => stay.createdAt >= subDays(new Date(), 90));
    const ahead = booked.map((stay) => differenceInCalendarDays(parseISO(stay.checkIn), stay.createdAt));
    const lately = nights.filter((night) => night.date >= recent && night.date <= today);

    return ok(c, {
      months: months.map((start) => {
        const days = eachDayOfInterval({ start, end: endOfMonth(start) })
          .map(iso)
          .filter((date) => date <= today);
        const sold = nights.filter((night) => night.date >= days[0] && night.date <= days[days.length - 1]);
        return {
          month: iso(start),
          revenue: sold.reduce((sum, night) => sum + night.price, 0),
          nights: sold.length,
          available: rooms * days.length,
        };
      }),
      leadTime: LEAD_TIMES.map((range, index) => ({
        label: range.label,
        count: ahead.filter((days) => days <= range.max && (index === 0 || days > LEAD_TIMES[index - 1].max)).length,
      })),
      countries: [...new Set(lately.map((night) => night.country))]
        .map((country) => {
          const own = lately.filter((night) => night.country === country);
          return { country, nights: own.length, stays: new Set(own.map((night) => night.id)).size };
        })
        .sort((a, b) => b.nights - a.nights),
    });
  });
