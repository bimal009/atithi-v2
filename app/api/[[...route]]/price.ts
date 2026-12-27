import { zValidator } from "@hono/zod-validator";
import { and, eq, ilike, inArray } from "drizzle-orm";
import { eachDayOfInterval, format, getDay, parseISO } from "date-fns";
import { Hono } from "hono";
import { z } from "zod";

import { priceFormSchema } from "@/features/rates/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { roomType, roomTypePrice } from "@/lib/db/schema";

export const priceRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("prices"))
  .get(
    "/:propertyId",
    zValidator(
      "query",
      PageQuerySchema.extend({
        from: z.iso.date(),
        to: z.iso.date(),
        q: z.string().trim().default(""),
        roomTypeId: z.string().optional(),
      }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    requireProperty,
    async (c) => {
      const propertyId = c.get("property").id;
      const { from, to, q, roomTypeId, page, limit } = c.req.valid("query");

      const rows = await db.query.roomType.findMany({
        where: {
          propertyId,
          name: { ilike: `%${q}%` },
          ...(roomTypeId && { id: roomTypeId }),
        },
        columns: { id: true, name: true, basePrice: true },
        with: { prices: { where: { date: { gte: from, lte: to } } } },
        orderBy: { createdAt: "asc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const total = await db.$count(
        roomType,
        and(
          eq(roomType.propertyId, propertyId),
          ilike(roomType.name, `%${q}%`),
          roomTypeId ? eq(roomType.id, roomTypeId) : undefined,
        ),
      );
      return paginated(c, rows, { page, limit }, total);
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
          property: c.get("access"),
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
