import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { nightlyPrices, planProblem, stayNights, stayTotals } from "@/features/rates/pricing";
import {
  activeStatuses,
  NO_PLAN,
  paymentSchema,
  reservationFormSchema,
  statusChangeSchema,
  type ReservationStatus,
} from "@/features/reservations/schema";
import { todayDate } from "@/lib/format";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { guest, payment, reservation, room, roomType } from "@/lib/db/schema";

const nextStatuses: Record<ReservationStatus, ReservationStatus[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Checked in", "Cancelled"],
  "Checked in": ["Checked out"],
  "Checked out": [],
  Cancelled: [],
};

async function findFreeRooms(
  client: Pick<typeof db, "query">,
  propertyId: string,
  checkIn: string,
  checkOut: string,
) {
  const rooms = await client.query.room.findMany({
    where: { propertyId, status: { ne: "Out of order" } },
    orderBy: { number: "asc" },
  });
  const stays = await client.query.reservation.findMany({
    where: {
      propertyId,
      status: { in: activeStatuses },
      checkIn: { lt: checkOut },
      checkOut: { gt: checkIn },
    },
  });
  const busy = new Set(stays.map((stay) => stay.roomId));
  return rooms.filter((item) => !busy.has(item.id));
}

export const reservationRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get("/", async (c) => {
    const rows = await db.query.reservation.findMany({
      where: { property: { organizationId: c.get("organization").id } },
      with: { property: true, guest: true, roomType: true, room: true },
      orderBy: { createdAt: "desc" },
    });
    return ok(c, rows);
  })
  .get("/property/:propertyId", async (c) => {
    const rows = await db.query.reservation.findMany({
      where: {
        propertyId: c.req.param("propertyId"),
        property: { organizationId: c.get("organization").id },
      },
      with: { property: true, guest: true, roomType: true, room: true },
      orderBy: { createdAt: "desc" },
    });
    return ok(c, rows);
  })
  .get(
    "/free-rooms/:propertyId",
    zValidator(
      "query",
      z.object({ checkIn: z.iso.date(), checkOut: z.iso.date() }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    async (c) => {
      const propertyId = c.req.param("propertyId");
      const { checkIn, checkOut } = c.req.valid("query");
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId: c.get("organization").id },
      });
      if (!found) return notFound(c, "Property not found.");

      const rooms = await findFreeRooms(db, propertyId, checkIn, checkOut);
      return ok(c, rooms.map((item) => ({ id: item.id, roomTypeId: item.roomTypeId })));
    },
  )
  .get("/:reservationId", async (c) => {
    const found = await db.query.reservation.findFirst({
      where: {
        id: c.req.param("reservationId"),
        property: { organizationId: c.get("organization").id },
      },
      with: {
        guest: true,
        roomType: { with: { images: { with: { file: true }, orderBy: { position: "asc" } } } },
        room: true,
        payments: true,
      },
    });
    if (!found) return notFound(c, "Reservation not found.");
    return ok(c, found);
  })
  .post(
    "/:propertyId",
    zValidator("json", reservationFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const propertyId = c.req.param("propertyId");
      const values = c.req.valid("json");
      const { checkIn, checkOut } = values;
      const today = todayDate();

      const type = await db.query.roomType.findFirst({
        where: {
          id: values.roomTypeId,
          propertyId,
          property: { organizationId: c.get("organization").id },
        },
        with: { ratePlans: { with: { ratePlan: true } } },
      });
      if (!type) return notFound(c, "Room type not found.");
      if (checkIn < today) return conflict(c, "Check-in cannot be in the past.");
      if (stayNights(checkIn, checkOut).length > 90) {
        return conflict(c, "Book 90 nights or fewer.");
      }
      if (values.adults > type.adults || values.adults + values.children > type.maxGuests) {
        return conflict(c, `${type.name} sleeps ${type.maxGuests}, with up to ${type.adults} adults.`);
      }

      const link = type.ratePlans.find((item) => item.ratePlanId === values.ratePlanId);
      if (values.ratePlanId !== NO_PLAN) {
        if (!link || !link.ratePlan.active) return notFound(c, "Rate plan not found.");
        const problem = planProblem(link.ratePlan, checkIn, checkOut, today);
        if (problem) return conflict(c, `${link.ratePlan.name}: ${problem}.`);
      }

      const datePrices = await db.query.roomTypePrice.findMany({
        where: { roomTypeId: type.id, date: { gte: checkIn, lt: checkOut } },
      });
      const nights = nightlyPrices({
        checkIn,
        checkOut,
        rate: type.rate,
        datePrices,
        plan: link?.ratePlan,
        fixedPrice: link?.price,
      });
      const { serviceCharge, vat, total } = stayTotals(nights, link?.ratePlan.taxIncluded ?? false);

      const row = await db.transaction(async (tx) => {
        // The lock makes two bookings for the same room type wait for each other.
        await tx.select().from(roomType).where(eq(roomType.id, type.id)).for("update");
        const free = await findFreeRooms(tx, propertyId, checkIn, checkOut);
        const picked = free.find((item) => item.roomTypeId === type.id);
        if (!picked) return null;

        const contact = {
          name: values.guest,
          email: values.email,
          nationality: values.nationality,
        };
        const [savedGuest] = await tx
          .insert(guest)
          .values({ ...contact, phone: values.phone.replace(/[\s-]/g, ""), propertyId })
          .onConflictDoUpdate({
            target: [guest.propertyId, guest.phone],
            // A booking without an email keeps the one we already have.
            set: { ...contact, email: values.email || undefined },
          })
          .returning();

        const [inserted] = await tx
          .insert(reservation)
          .values({
            propertyId,
            guestId: savedGuest.id,
            roomTypeId: type.id,
            roomId: picked.id,
            checkIn,
            checkOut,
            adults: values.adults,
            children: values.children,
            source: values.source,
            note: values.note,
            ratePlanName: link?.ratePlan.name,
            nights,
            serviceCharge,
            vat,
            total,
          })
          .returning();
        return inserted;
      });
      if (!row) return conflict(c, `No ${type.name} room is free for these dates.`);
      return created(c, row);
    },
  )
  .patch(
    "/:reservationId/status",
    zValidator("json", statusChangeSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { status } = c.req.valid("json");
      const found = await db.query.reservation.findFirst({
        where: {
          id: c.req.param("reservationId"),
          property: { organizationId: c.get("organization").id },
        },
        with: { room: true },
      });
      if (!found) return notFound(c, "Reservation not found.");
      if (!nextStatuses[found.status].includes(status)) {
        return conflict(c, `A ${found.status.toLowerCase()} booking cannot be ${status.toLowerCase()}.`);
      }
      if (status === "Checked in") {
        if (found.checkIn > todayDate()) return conflict(c, "This guest arrives later.");
        const inside = await db.query.reservation.findFirst({
          where: { roomId: found.roomId, status: "Checked in" },
        });
        if (inside) return conflict(c, `Check out room ${found.room.number} first.`);
      }

      const row = await db.transaction(async (tx) => {
        const [updated] = await tx
          .update(reservation)
          .set({ status })
          .where(eq(reservation.id, found.id))
          .returning();
        if (status === "Checked out") {
          await tx.update(room).set({ cleaning: "Dirty" }).where(eq(room.id, found.roomId));
        }
        return updated;
      });
      return ok(c, row, "Saved.");
    },
  )
  .post(
    "/:reservationId/payment",
    zValidator("json", paymentSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const values = c.req.valid("json");
      const found = await db.query.reservation.findFirst({
        where: {
          id: c.req.param("reservationId"),
          property: { organizationId: c.get("organization").id },
        },
      });
      if (!found) return notFound(c, "Reservation not found.");

      const row = await db.transaction(async (tx) => {
        // Read again under a lock, so two payments cannot both pass the balance check.
        const [current] = await tx
          .select()
          .from(reservation)
          .where(eq(reservation.id, found.id))
          .for("update");
        if (current.status === "Cancelled" || values.amount > current.total - current.paid) {
          return null;
        }
        await tx.insert(payment).values({ ...values, reservationId: current.id });
        const [updated] = await tx
          .update(reservation)
          .set({ paid: current.paid + values.amount })
          .where(eq(reservation.id, current.id))
          .returning();
        return updated;
      });
      if (!row) return conflict(c, "This is more than the balance due.");
      return ok(c, row, "Saved.");
    },
  );
