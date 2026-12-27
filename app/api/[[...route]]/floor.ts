import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { createFloorSchema, updateFloorSchema } from "@/features/floor/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { floor } from "@/lib/db/schema";

export const floorRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("rooms"))
  .get(
    "/:propertyId",
    zValidator("query", PageQuerySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { page, limit } = c.req.valid("query");
      const propertyId = c.get("property").id;

      const rows = await db.query.floor.findMany({
        where: { propertyId },
        columns: { id: true, name: true, level: true },
        with: { rooms: { columns: { id: true, number: true, status: true }, orderBy: { number: "asc" } } },
        orderBy: { level: "asc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const total = await db.$count(floor, eq(floor.propertyId, propertyId));
      return paginated(c, rows, { page, limit }, total);
    },
  )
  .post(
    "/:propertyId",
    zValidator("json", createFloorSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const propertyId = c.get("property").id;

      const [row] = await db
        .insert(floor)
        .values({ ...c.req.valid("json"), propertyId })
        .returning();
      return created(c, row);
    },
  )
  .patch(
    "/:floorId",
    zValidator("json", updateFloorSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const before = await db.query.floor.findFirst({
        where: {
          id: c.req.param("floorId"),
          property: c.get("access"),
        },
      });
      if (!before) return notFound(c, "Floor not found.");

      const [row] = await db
        .update(floor)
        .set({ ...c.req.valid("json"), updatedAt: new Date() })
        .where(eq(floor.id, before.id))
        .returning();
      return ok(c, row, "Saved.");
    },
  )
  .delete("/:floorId", async (c) => {
    const found = await db.query.floor.findFirst({
      where: {
        id: c.req.param("floorId"),
        property: c.get("access"),
      },
      with: { rooms: true },
    });
    if (!found) return notFound(c, "Floor not found.");
    if (found.rooms.length > 0) {
      return conflict(c, "Move or delete the rooms on this floor first.");
    }

    await db.delete(floor).where(eq(floor.id, found.id));
    return ok(c, found.id, "Deleted.");
  });
