import { zValidator } from "@hono/zod-validator";
import { and, inArray, isNull } from "drizzle-orm";
import { Hono } from "hono";

import { notificationListSchema } from "@/features/notifications/schema";
import {
  accessTo,
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { ok, paginated } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { notification } from "@/lib/db/schema";

export const notificationRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("overview"))
  .get(
    "/",
    zValidator("query", notificationListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { page, limit, tab } = c.req.valid("query");
      const where = {
        property: c.get("access"),
        // Message notifications quote the guest, so they need the inbox permission.
        OR: [
          { kind: { ne: "message" as const } },
          { property: accessTo(c.get("member"), "inbox") },
        ],
      };

      const [rows, found] = await Promise.all([
        db.query.notification.findMany({
          where: tab === "unread" ? { ...where, readAt: { isNull: true } } : where,
          orderBy: { createdAt: "desc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.notification.findMany({ where, columns: { readAt: true } }),
      ]);
      const unread = found.filter((item) => !item.readAt).length;

      return paginated(c, rows, { page, limit }, tab === "unread" ? unread : found.length, [
        { key: "all", value: found.length },
        { key: "unread", value: unread },
      ]);
    },
  )
  .patch("/read", async (c) => {
    const properties = await db.query.property.findMany({
      where: c.get("access"),
      columns: { id: true },
    });
    await db
      .update(notification)
      .set({ readAt: new Date() })
      .where(
        and(
          isNull(notification.readAt),
          inArray(
            notification.propertyId,
            properties.map((item) => item.id),
          ),
        ),
      );
    return ok(c, null, "Saved.");
  });
