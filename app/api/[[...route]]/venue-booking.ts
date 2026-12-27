import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import { bookingFormSchema, bookingListSchema, venueTotal } from "@/features/venues/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, paginated } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { notification, venueBooking } from "@/lib/db/schema";
import { formatDate } from "@/lib/format";

export const venueBookingRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("bookings"))
  .get(
    "/property/:propertyId",
    zValidator("query", bookingListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { page, limit, q } = c.req.valid("query");
      const propertyId = c.get("property").id;
      const search = { ilike: `%${q}%` };
      const where = {
        propertyId,
        OR: [{ id: search }, { customer: search }, { phone: search }, { venue: { name: search } }],
      };

      const [rows, matches] = await Promise.all([
        db.query.venueBooking.findMany({
          where,
          with: { venue: { columns: { name: true } } },
          orderBy: { date: "asc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.venueBooking.findMany({ where, columns: { id: true } }),
      ]);
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .post(
    "/property/:propertyId",
    zValidator("json", bookingFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const values = c.req.valid("json");
      const propertyId = c.get("property").id;
      // A full day clashes with every slot on that date.
      const found = await db.query.venue.findFirst({
        where: { id: values.venueId, propertyId },
        with: {
          bookings: {
            where: {
              date: values.date,
              ...(values.slot !== "Full day" && { slot: { in: [values.slot, "Full day"] } }),
            },
            columns: { id: true },
            limit: 1,
          },
        },
      });
      if (!found) return notFound(c, "Venue not found.");
      if (values.guests > found.capacity) {
        return conflict(c, `${found.name} holds ${found.capacity} guests`);
      }
      if ((found.priceUnit === "Per hour" || found.priceUnit === "Per 6 hours") && !values.hours) {
        return conflict(c, "Enter the hours");
      }
      if (found.bookings.length > 0) {
        return conflict(c, `${found.name} is already booked at that time`);
      }

      const [row] = await db
        .insert(venueBooking)
        .values({ ...values, propertyId, total: venueTotal(found, values) })
        .returning();
      await db.insert(notification).values({
        propertyId,
        kind: "venue",
        title: "New venue booking",
        description: `${values.customer}, ${found.name}, ${formatDate(values.date, "d MMM")}`,
        href: `/properties/${propertyId}/venues/bookings?q=${row.id}`,
      });
      return created(c, row);
    },
  );
