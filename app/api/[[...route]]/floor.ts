import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { createFloorSchema, updateFloorSchema } from "@/features/floor/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { floor } from "@/lib/db/schema";

export const floorRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get(
    "/",
    zValidator("query", z.object({ propertyId: z.string() }), (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { propertyId } = c.req.valid("query");
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId: c.get("organization").id },
      });
      if (!found) return notFound(c, "Property not found.");

      const rows = await db.query.floor.findMany({
        where: { propertyId },
        orderBy: { level: "asc" },
      });
      return ok(c, rows);
    },
  )
  .post(
    "/",
    zValidator("query", z.object({ propertyId: z.string() }), (result) => {
      if (!result.success) throw result.error;
    }),
    zValidator("json", createFloorSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { propertyId } = c.req.valid("query");
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId: c.get("organization").id },
      });
      if (!found) return notFound(c, "Property not found.");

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
          property: { organizationId: c.get("organization").id },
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
        property: { organizationId: c.get("organization").id },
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
