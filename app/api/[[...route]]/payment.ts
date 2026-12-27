import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import { paymentListSchema } from "@/features/payments/schema";
import { paymentMethods } from "@/features/reservations/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { paginated } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { todayDate } from "@/lib/format";

export const paymentRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("payments"))
  .get(
    "/property/:propertyId",
    zValidator("query", paymentListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { page, limit, q, method } = c.req.valid("query");
      const propertyId = c.get("property").id;
      const today = todayDate();
      const search = { ilike: `%${q}%` };
      const where = {
        reservation: { propertyId },
        ...(method !== "All" && { method }),
        OR: [
          { id: search },
          { reservationId: search },
          { reservation: { guest: { name: search } } },
        ],
      };

      const [rows, matches, bookings, month] = await Promise.all([
        db.query.payment.findMany({
          where,
          with: {
            reservation: {
              columns: {},
              with: { guest: { columns: { name: true } } },
            },
          },
          orderBy: { createdAt: "desc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.payment.findMany({ where, columns: { id: true } }),
        db.query.reservation.findMany({
          where: { propertyId, status: { ne: "Cancelled" } },
          columns: { total: true, paidAmount: true, checkOut: true },
        }),
        db.query.payment.findMany({
          where: {
            reservation: { propertyId },
            createdAt: { gte: new Date(`${today.slice(0, 7)}-01T00:00:00+05:45`) },
          },
          columns: { amount: true, method: true },
        }),
      ]);

      const stats = [
        {
          key: "toCollect",
          value: bookings.reduce((sum, item) => sum + item.total - item.paidAmount, 0),
        },
        {
          key: "dueToday",
          value: bookings
            .filter((item) => item.checkOut === today)
            .reduce((sum, item) => sum + item.total - item.paidAmount, 0),
        },
        ...paymentMethods.map((name) => ({
          key: name,
          value: month
            .filter((item) => item.method === name)
            .reduce((sum, item) => sum + item.amount, 0),
        })),
      ];

      return paginated(c, rows, { page, limit }, matches.length, stats);
    },
  );
