import { addDays, format, parseISO } from "date-fns";
import { Hono } from "hono";

import { activeStatuses } from "@/features/reservations/schema";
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

const CHART_DAYS = 14;

export const dashboardRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("overview"))
  .get("/property/:propertyId", requireProperty, async (c) => {
    const propertyId = c.get("property").id;
    const today = todayDate();
    const day = (offset: number) =>
      format(addDays(parseISO(today), offset), "yyyy-MM-dd");

    const [roomTypes, stays, payments] = await Promise.all([
      db.query.roomType.findMany({
        where: { propertyId },
        with: {
          images: {
            with: { file: true },
            orderBy: { position: "asc" },
            limit: 1,
          },
          prices: { where: { date: today } },
          rooms: { with: { floor: true }, orderBy: { number: "asc" } },
        },
        orderBy: { createdAt: "asc" },
      }),
      db.query.reservation.findMany({
        where: {
          propertyId,
          status: { ne: "Cancelled" },
          OR: [
            { status: "Pending" },
            {
              checkIn: { lt: day(CHART_DAYS) },
              checkOut: { gte: day(1 - CHART_DAYS) },
            },
          ],
        },
        with: {
          guest: { columns: { name: true } },
          room: { columns: { number: true } },
          roomType: { columns: { name: true } },
        },
        orderBy: { checkIn: "asc", id: "asc" },
      }),
      db.query.payment.findMany({
        where: {
          reservation: { propertyId },
          createdAt: { gte: new Date(`${today}T00:00:00+05:45`) },
        },
        columns: { amount: true },
      }),
    ]);

    const now = new Date();
    const booked = stays.filter(
      (stay) =>
        stay.status === "Checked out" ||
        (activeStatuses.includes(stay.status) &&
          (stay.status !== "Pending" ||
            !stay.holdExpiresAt ||
            stay.holdExpiresAt > now)),
    );
    const total = roomTypes.reduce((sum, type) => sum + type.rooms.length, 0);

    const nights = Array.from({ length: CHART_DAYS * 2 - 1 }, (_, index) => {
      const date = day(index + 1 - CHART_DAYS);
      const sold = booked.filter(
        (stay) => stay.checkIn <= date && stay.checkOut > date,
      );
      return {
        date,
        sold: sold.length,
        free: Math.max(0, total - sold.length),
        revenue: sold.reduce(
          (sum, stay) =>
            sum +
            (stay.nightlyPrices.find((night) => night.date === date)?.price ??
              0),
          0,
        ),
      };
    });

    const arrivals = stays.filter(
      (stay) =>
        stay.checkIn === today &&
        (stay.status === "Confirmed" || stay.status === "Checked in"),
    );
    const departures = stays.filter(
      (stay) =>
        stay.checkOut === today &&
        (stay.status === "Checked in" || stay.status === "Checked out"),
    );
    const inHouse = stays.filter((stay) => stay.status === "Checked in");

    return ok(c, {
      total,
      nights,
      stats: {
        arrivals: arrivals.length,
        toArrive: arrivals.filter((stay) => stay.status === "Confirmed").length,
        departures: departures.length,
        toLeave: departures.filter((stay) => stay.status === "Checked in")
          .length,
        guests: inHouse.reduce(
          (sum, stay) => sum + stay.adults + stay.children,
          0,
        ),
        roomsInHouse: inHouse.length,
        collected: payments.reduce((sum, item) => sum + item.amount, 0),
        payments: payments.length,
      },
      today: stays.filter(
        (stay) =>
          stay.status === "Pending" ||
          stay.status === "Checked in" ||
          (stay.status === "Confirmed" && stay.checkIn === today),
      ),
      roomTypes: roomTypes.map(({ prices, rooms, ...type }) => ({
        ...type,
        price: prices[0]?.price ?? type.basePrice,
        // Check-in does not change the room row, so the stay decides what the room shows.
        rooms: rooms.map((room) => {
          const stay = stays.find(
            (item) =>
              item.roomId === room.id &&
              (item.status === "Checked in" ||
                (item.status === "Confirmed" && item.checkIn === today)),
          );
          return {
            ...room,
            status:
              !stay || room.status === "Out of order"
                ? room.status
                : stay.status === "Checked in"
                  ? ("Occupied" as const)
                  : ("Reserved" as const),
            guest: stay?.guest.name,
            arriving: stay?.status === "Confirmed",
          };
        }),
      })),
    });
  });
