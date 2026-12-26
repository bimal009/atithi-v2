import { zValidator } from "@hono/zod-validator";
import { and, eq, inArray } from "drizzle-orm";
import { eachDayOfInterval, format, getDay, parseISO } from "date-fns";
import { Hono } from "hono";
import { z } from "zod";

import { priceFormSchema } from "@/features/rates/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { roomTypePrice } from "@/lib/db/schema";

export const priceRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get(
    "/:propertyId",
    zValidator(
      "query",
      z.object({ from: z.iso.date(), to: z.iso.date() }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    async (c) => {
      const propertyId = c.req.param("propertyId");
      const { from, to } = c.req.valid("query");
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId: c.get("organization").id },
      });
      if (!found) return notFound(c, "Property not found.");

      const roomTypes = await db.query.roomType.findMany({
        where: { propertyId },
        columns: { id: true, name: true, rate: true },
        orderBy: { createdAt: "asc" },
      });
      const prices = await db.query.roomTypePrice.findMany({
        where: { date: { gte: from, lte: to }, roomType: { propertyId } },
      });
      return ok(c, { roomTypes, prices });
    },
  )
  .put(
    "/",
    zValidator("json", priceFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { roomTypeId, from, to, weekdays, price } = c.req.valid("json");
      const found = await db.query.roomType.findFirst({
        where: {
          id: roomTypeId,
          property: { organizationId: c.get("organization").id },
        },
      });
      if (!found) return notFound(c, "Room type not found.");

      const dates = eachDayOfInterval({
        start: parseISO(from),
        end: parseISO(to),
      })
        .filter(
          (day) => weekdays.length === 0 || weekdays.includes(getDay(day)),
        )
        .map((day) => format(day, "yyyy-MM-dd"));

      if (dates.length > 0) {
        if (price === null) {
          await db
            .delete(roomTypePrice)
            .where(
              and(
                eq(roomTypePrice.roomTypeId, roomTypeId),
                inArray(roomTypePrice.date, dates),
              ),
            );
        } else {
          await db
            .insert(roomTypePrice)
            .values(dates.map((date) => ({ roomTypeId, date, price })))
            .onConflictDoUpdate({
              target: [roomTypePrice.roomTypeId, roomTypePrice.date],
              set: { price },
            });
        }
      }
      return ok(c, dates.length, "Saved.");
    },
  );
