import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import {
  paymentSchema,
  reservationFormSchema,
  statusChangeSchema,
  type ReservationStatus, reservationTabs } from "@/features/reservations/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, ok, paginated } from "@/lib/api/response";
import { SOURCE_CHANNEL } from "@/features/reservations/schema";
import { CHANNELS } from "@/lib/constants";
import { formatDate, formatNpr, todayDate } from "@/lib/format";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { sendReply } from "@/lib/chat/actions/reply";
import { createReservation, findFreeRooms, isRoomTaken } from "@/lib/reservations";
import { db } from "@/lib/db/db";
import { notification, payment, reservation, room, roomType } from "@/lib/db/schema";

const nextStatuses: Record<ReservationStatus, ReservationStatus[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Checked in", "Cancelled"],
  "Checked in": ["Checked out"],
  "Checked out": [],
  Cancelled: [],
};

type Where = NonNullable<NonNullable<Parameters<typeof db.query.reservation.findMany>[0]>["where"]>;

const listQuery = PageQuerySchema.extend({
  q: z.string().trim().default(""),
  tab: z.enum(reservationTabs).default("All"),
  source: z.string().default("All"),
  payment: z.string().default("All"),
  property: z.string().default("All"),
});

// Without a property it lists the bookings of every property.
async function listReservations(
  access: PropertyVariables["access"],
  propertyId: string | undefined,
  query: z.infer<typeof listQuery>,
) {
  const where: Where = { property: access };
  if (propertyId) where.propertyId = propertyId;
  // Filters and tab counts look at every booking, but only one page is sent.
  const all = await db.query.reservation.findMany({
    where,
    columns: { id: true, checkIn: true, status: true, paidAmount: true, total: true, source: true },
    with: { guest: { columns: { name: true, phone: true } }, property: { columns: { name: true } } },
    orderBy: { createdAt: "desc", id: "asc" },
  });
  const today = todayDate();
  const inTab = (item: (typeof all)[number], tab: (typeof reservationTabs)[number]) => {
    if (tab === "Arriving today") return item.checkIn === today && item.status === "Confirmed";
    if (tab === "In house") return item.status === "Checked in";
    if (tab === "Pending" || tab === "Cancelled") return item.status === tab;
    return true;
  };
  const matches = all.filter(
    (item) =>
      `${item.guest.name} ${item.id} ${item.guest.phone}`.toLowerCase().includes(query.q.toLowerCase()) &&
      (query.source === "All" || CHANNELS[SOURCE_CHANNEL[item.source]].name === query.source) &&
      (query.payment === "All" ||
        (item.paidAmount >= item.total ? "Paid" : item.paidAmount > 0 ? "Partial" : "Unpaid") === query.payment) &&
      (query.property === "All" || item.property.name === query.property),
  );
  const inCurrentTab = matches.filter((item) => inTab(item, query.tab));
  const ids = inCurrentTab.slice((query.page - 1) * query.limit, query.page * query.limit).map((item) => item.id);
  const rows = await db.query.reservation.findMany({
    where: { AND: [where, { id: { in: ids } }] },
    with: { property: true, guest: true, roomType: true, room: true },
    orderBy: { createdAt: "desc", id: "asc" },
  });
  const stats = reservationTabs.map((tab) => ({ key: tab, value: matches.filter((item) => inTab(item, tab)).length }));
  return { rows, total: inCurrentTab.length, stats };
}

export const reservationRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan)
  // Accountants take payments but do not change bookings, so this comes before the check below.
  .post(
    "/:reservationId/payment",
    requireAccess("payments"),
    zValidator("json", paymentSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const values = c.req.valid("json");
      const found = await db.query.reservation.findFirst({
        where: {
          id: c.req.param("reservationId"),
          property: c.get("access"),
        },
        with: { conversation: true, property: { with: { assistant: true } } },
      });
      if (!found) return notFound(c, "Reservation not found.");

      const row = await db.transaction(async (tx) => {
        // Read again under a lock, so two payments cannot both pass the balance check.
        const [current] = await tx
          .select()
          .from(reservation)
          .where(eq(reservation.id, found.id))
          .for("update");
        if (current.status === "Cancelled" || values.amount > current.total - current.paidAmount) {
          return null;
        }
        await tx.insert(payment).values({ ...values, reservationId: current.id });
        // "Confirm bookings by itself" on the Booking assistant page.
        const confirm =
          current.status === "Pending" &&
          !!found.property.assistant?.confirmBookings &&
          !(await isRoomTaken(tx, current));
        const [updated] = await tx
          .update(reservation)
          .set({
            paidAmount: current.paidAmount + values.amount,
            ...(confirm && { status: "Confirmed" as const, holdExpiresAt: null }),
          })
          .where(eq(reservation.id, current.id))
          .returning();
        await tx.insert(notification).values({
          propertyId: current.propertyId,
          kind: "payment",
          title: "Payment recorded",
          description: `${formatNpr(values.amount)} by ${values.method} for ${current.id}`,
          href: `/properties/${current.propertyId}/reservations/${current.id}`,
        });
        return updated;
      });
      if (!row) return conflict(c, "This is more than the balance due.");
      if (found.status === "Pending" && row.status === "Confirmed" && found.conversation) {
        await sendReply(
          found.conversation,
          `We received ${formatNpr(values.amount)}. Your booking ${row.id} is confirmed for ${formatDate(row.checkIn, "d MMM")} to ${formatDate(row.checkOut, "d MMM")}.`,
        );
      }
      return ok(c, row, "Saved.");
    },
  )
  .use(requireAccess("bookings"))
  .get(
    "/",
    zValidator("query", listQuery, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const query = c.req.valid("query");
      const { rows, total, stats } = await listReservations(c.get("access"), undefined, query);
      return paginated(c, rows, query, total, stats);
    },
  )
  .get(
    "/property/:propertyId",
    zValidator("query", listQuery, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const query = c.req.valid("query");
      const { rows, total, stats } = await listReservations(c.get("access"), c.req.param("propertyId"), query);
      return paginated(c, rows, query, total, stats);
    },
  )
  .get(
    "/free-rooms/:propertyId",
    zValidator(
      "query",
      PageQuerySchema.pick({ limit: true }).extend({
        checkIn: z.iso.date(),
        checkOut: z.iso.date(),
        q: z.string().trim().default(""),
      }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    requireProperty,
    async (c) => {
      const propertyId = c.get("property").id;
      const { checkIn, checkOut, q, limit } = c.req.valid("query");

      const rooms = await findFreeRooms(db, propertyId, checkIn, checkOut);
      // The picker shows a few room types and searches for the rest.
      const roomTypes = await db.query.roomType.findMany({
        where: { propertyId, name: { ilike: `%${q}%` } },
        limit,
        with: { images: { with: { file: true }, orderBy: { position: "asc" } } },
        orderBy: { createdAt: "asc" },
      });
      return ok(c, { roomTypes, rooms: rooms.map((item) => ({ id: item.id, roomTypeId: item.roomTypeId })) });
    },
  )
  .get(
    "/calendar/:propertyId",
    zValidator(
      "query",
      z.object({ from: z.iso.date(), to: z.iso.date(), type: z.string().default("All") }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    requireProperty,
    async (c) => {
      const propertyId = c.get("property").id;
      const { from, to, type } = c.req.valid("query");

      // Not paged: the chart shows every room of the chosen type and every stay in the dates.
      const roomTypes = await db.query.roomType.findMany({
        where: type === "All" ? { propertyId } : { propertyId, name: type },
        columns: { id: true, name: true },
        with: {
          rooms: {
            columns: { id: true, number: true, roomTypeId: true, status: true, closedUntil: true, note: true },
            orderBy: { number: "asc" },
          },
        },
        orderBy: { createdAt: "asc" },
      });
      const reservations = await db.query.reservation.findMany({
        where: { propertyId, status: { ne: "Cancelled" }, checkIn: { lte: to }, checkOut: { gte: from } },
        columns: { id: true, roomId: true, status: true, checkIn: true, checkOut: true, source: true },
        with: { guest: { columns: { name: true } } },
      });
      return ok(c, { roomTypes, reservations });
    },
  )
  .get("/:reservationId", async (c) => {
    const found = await db.query.reservation.findFirst({
      where: {
        id: c.req.param("reservationId"),
        property: c.get("access"),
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
    requireProperty,
    async (c) => {
      const row = await createReservation(c.get("property").id, c.req.valid("json"));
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
          property: c.get("access"),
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
        await tx.select().from(roomType).where(eq(roomType.id, found.roomTypeId)).for("update");
        if (status === "Confirmed" && (await isRoomTaken(tx, found))) return null;
        const [updated] = await tx
          .update(reservation)
          .set({
            status,
            ...(status === "Confirmed" ? { holdExpiresAt: null } : {}),
          })
          .where(eq(reservation.id, found.id))
          .returning();
        if (status === "Checked out") {
          await tx.update(room).set({ cleaningStatus: "Dirty" }).where(eq(room.id, found.roomId));
        }
        return updated;
      });
      if (!row) return conflict(c, `The hold ran out and room ${found.room.number} is booked by someone else.`);
      return ok(c, row, "Saved.");
    },
  );
