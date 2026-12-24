import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { createRoomSchema, updateRoomSchema } from "@/features/room/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { room } from "@/lib/db/schema";

export const roomRoutes = new Hono<{ Variables: OrganizationVariables }>()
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

      const rows = await db.query.room.findMany({
        where: { propertyId },
        with: { roomType: true, floor: true },
        orderBy: { number: "asc" },
      });
      return ok(c, rows);
    },
  )
  .post(
    "/",
    zValidator("query", z.object({ propertyId: z.string() }), (result) => {
      if (!result.success) throw result.error;
    }),
    zValidator("json", createRoomSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { propertyId } = c.req.valid("query");
      const values = c.req.valid("json");
      const type = await db.query.roomType.findFirst({
        where: {
          id: values.roomTypeId,
          propertyId,
          property: { organizationId: c.get("organization").id },
        },
      });
      if (!type) return notFound(c, "Room type not found.");
      const level = await db.query.floor.findFirst({
        where: { id: values.floorId, propertyId },
      });
      if (!level) return notFound(c, "Floor not found.");

      const [row] = await db
        .insert(room)
        .values({ ...values, propertyId })
        .returning();
      return created(c, row);
    },
  )
  .patch(
    "/:roomId",
    zValidator("json", updateRoomSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const values = c.req.valid("json");
      const before = await db.query.room.findFirst({
        where: {
          id: c.req.param("roomId"),
          property: { organizationId: c.get("organization").id },
        },
      });
      if (!before) return notFound(c, "Room not found.");
      if (values.roomTypeId) {
        const type = await db.query.roomType.findFirst({
          where: { id: values.roomTypeId, propertyId: before.propertyId },
        });
        if (!type) return notFound(c, "Room type not found.");
      }

      if (values.floorId) {
        const level = await db.query.floor.findFirst({
          where: { id: values.floorId, propertyId: before.propertyId },
        });
        if (!level) return notFound(c, "Floor not found.");
      }

      const [row] = await db
        .update(room)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(room.id, before.id))
        .returning();
      return ok(c, row, "Saved.");
    },
  )
  .delete("/:roomId", async (c) => {
    const found = await db.query.room.findFirst({
      where: {
        id: c.req.param("roomId"),
        property: { organizationId: c.get("organization").id },
      },
    });
    if (!found) return notFound(c, "Room not found.");

    await db.delete(room).where(eq(room.id, found.id));
    return ok(c, found.id, "Deleted.");
  });
