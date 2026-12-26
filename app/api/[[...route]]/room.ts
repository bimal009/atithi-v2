import { zValidator } from "@hono/zod-validator";
import { eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { createRoomSchema, roomStatuses, updateRoomSchema } from "@/features/room/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { room } from "@/lib/db/schema";

type Where = NonNullable<NonNullable<Parameters<typeof db.query.room.findMany>[0]>["where"]>;

export const roomRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get(
    "/:propertyId",
    zValidator(
      "query",
      PageQuerySchema.extend({
        q: z.string().trim().default(""),
        type: z.string().default("All"),
        floor: z.string().default("All"),
        status: z.enum(["All", ...roomStatuses]).default("All"),
      }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    async (c) => {
      const { page, limit, q, type, floor, status } = c.req.valid("query");
      const propertyId = c.req.param("propertyId");
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId: c.get("organization").id },
      });
      if (!found) return notFound(c, "Property not found.");

      // A filter is left out, not set to undefined, which the query builder rejects.
      const where: Where = { propertyId };
      if (status !== "All") where.status = status;
      if (type !== "All") where.roomType = { name: type };
      if (floor !== "All") where.floor = { name: floor };
      if (q) where.RAW = (table) => sql`${table.number}::text like ${`%${q}%`}`;
      const rows = await db.query.room.findMany({
        where,
        with: { roomType: true, floor: true },
        orderBy: { number: "asc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const matches = await db.query.room.findMany({ where, columns: { id: true } });
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .post(
    "/:propertyId",
    zValidator("json", createRoomSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const propertyId = c.req.param("propertyId");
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
