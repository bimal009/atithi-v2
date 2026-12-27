import { addDays, format, parseISO, subDays, subMonths } from "date-fns";
import { Hono } from "hono";

import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { todayDate } from "@/lib/format";

const AHEAD_DAYS = 14;

export const portfolioRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("overview"))
  .get("/", async (c) => {
    const now = new Date();
    const today = todayDate();
    const shift = (date: string, days: number) => format(addDays(parseISO(date), days), "yyyy-MM-dd");
    const days = Array.from({ length: AHEAD_DAYS }, (_, index) => shift(today, index));
    const monthStart = `${today.slice(0, 7)}-01`;
    const previousStart = format(subMonths(parseISO(monthStart), 1), "yyyy-MM-dd");
    // The same number of days, so the two months compare fairly.
    const monthDays = Array.from({ length: Number(today.slice(8)) }, (_, index) => shift(monthStart, index));
    const previousDays = monthDays.map((_, index) => shift(previousStart, index));
    // 364 days back keeps the same weekdays.
    const lastYear = days.map((date) => format(subDays(parseISO(date), 364), "yyyy-MM-dd"));

    const properties = await db.query.property.findMany({
      where: c.get("access"),
      with: {
        cover: true,
        rooms: { columns: { status: true } },
        reservations: {
          where: {
            status: { ne: "Cancelled" },
            AND: [
              {
                OR: [
                  { status: { ne: "Pending" } },
                  { holdExpiresAt: { isNull: true } },
                  { holdExpiresAt: { gt: now } },
                ],
              },
              {
                OR: [
                  { checkIn: { lte: days[days.length - 1] }, checkOut: { gt: previousStart } },
                  { checkIn: { lte: lastYear[lastYear.length - 1] }, checkOut: { gt: lastYear[0] } },
                  { status: "Pending" },
                  { createdAt: { gte: subDays(now, 1) } },
                ],
              },
            ],
          },
          with: { guest: { columns: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "asc", id: "asc" },
    });

    const stays = properties.flatMap((property) => property.reservations);
    const nightsOn = (list: typeof stays, date: string) =>
      list.flatMap((stay) =>
        stay.nightlyPrices
          .filter((night) => night.date === date)
          .map((night) => ({ price: night.price, source: stay.source })),
      );
    const sum = (list: { price: number }[]) => list.reduce((total, night) => total + night.price, 0);

    const rows = properties.map((property) => {
      const tonight = nightsOn(property.reservations, today);
      return {
        id: property.id,
        name: property.name,
        province: property.province,
        cover: property.cover,
        rooms: property.rooms.filter((room) => room.status !== "Out of order").length,
        occupied: tonight.length,
        arrivals: property.reservations.filter(
          (stay) => stay.checkIn === today && (stay.status === "Confirmed" || stay.status === "Checked in"),
        ).length,
        departures: property.reservations.filter(
          (stay) => stay.checkOut === today && (stay.status === "Checked in" || stay.status === "Checked out"),
        ).length,
        averageRate: tonight.length ? Math.round(sum(tonight) / tonight.length) : 0,
        revenue: sum(monthDays.flatMap((date) => nightsOn(property.reservations, date))),
        sold: days.map((date) => nightsOn(property.reservations, date).length),
      };
    });

    const rooms = rows.reduce((total, row) => total + row.rooms, 0);
    const share = (date: string) => (rooms ? Math.round((nightsOn(stays, date).length / rooms) * 100) : 0);
    const period = (dates: string[]) => {
      const nights = dates.flatMap((date) => nightsOn(stays, date));
      return { revenue: sum(nights), nights: nights.length, available: rooms * dates.length };
    };
    const monthNights = monthDays.flatMap((date) => nightsOn(stays, date));

    return ok(c, {
      today,
      days,
      properties: rows,
      forecast: days.map((date, index) => ({ date, thisYear: share(date), lastYear: share(lastYear[index]) })),
      daily: monthDays.map((date) => ({ date, revenue: sum(nightsOn(stays, date)) })),
      month: period(monthDays),
      previous: period(previousDays),
      sources: [...new Set(monthNights.map((night) => night.source))]
        .map((source) => {
          const nights = monthNights.filter((night) => night.source === source);
          return { source, nights: nights.length, revenue: sum(nights) };
        })
        .sort((a, b) => b.nights - a.nights),
      alerts: properties.flatMap((property) => {
        const requests = property.reservations.filter((stay) => stay.status === "Pending").length;
        const owing = property.reservations.filter(
          (stay) => stay.checkOut === today && stay.status === "Checked in" && stay.total > stay.paidAmount,
        ).length;
        return [
          ...(owing ? [{ kind: "payment" as const, count: owing, propertyId: property.id, property: property.name }] : []),
          ...(requests ? [{ kind: "request" as const, count: requests, propertyId: property.id, property: property.name }] : []),
        ];
      }),
      newBookings: properties
        .flatMap((property) =>
          property.reservations
            .filter((stay) => stay.createdAt >= subDays(now, 1))
            .map((stay) => ({
              id: stay.id,
              propertyId: property.id,
              property: property.name,
              guest: stay.guest.name,
              source: stay.source,
              checkIn: stay.checkIn,
              checkOut: stay.checkOut,
              total: stay.total,
              createdAt: stay.createdAt,
            })),
        )
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 5),
    });
  });
