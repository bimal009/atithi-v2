import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import {
  createRoomTypeSchema,
  updateRoomTypeSchema,
} from "@/features/room-type/schema";
import { removeUnusedImage } from "@/lib/api/image";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { roomType, roomTypeImage } from "@/lib/db/schema";

export const roomTypeRoutes = new Hono<{ Variables: OrganizationVariables }>()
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

      const rows = await db.query.roomType.findMany({
        where: { propertyId },
        with: {
          images: { with: { file: true }, orderBy: { position: "asc" } },
        },
        orderBy: { createdAt: "asc" },
      });
      return ok(c, rows);
    },
  )
  .post(
    "/",
    zValidator("query", z.object({ propertyId: z.string() }), (result) => {
      if (!result.success) throw result.error;
    }),
    zValidator("json", createRoomTypeSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { propertyId } = c.req.valid("query");
      const { imageIds, ...values } = c.req.valid("json");
      const organizationId = c.get("organization").id;
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId },
      });
      if (!found) return notFound(c, "Property not found.");
      const files = await db.query.file.findMany({
        where: { id: { in: imageIds }, organizationId },
      });
      if (files.length !== imageIds.length) {
        return notFound(c, "File not found.");
      }

      const row = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(roomType)
          .values({ ...values, propertyId })
          .returning();
        if (imageIds.length > 0) {
          await tx.insert(roomTypeImage).values(
            imageIds.map((fileId, position) => ({
              roomTypeId: inserted.id,
              fileId,
              position,
            })),
          );
        }
        return inserted;
      });
      return created(c, row);
    },
  )
  .patch(
    "/:roomTypeId",
    zValidator("json", updateRoomTypeSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { imageIds, ...values } = c.req.valid("json");
      const organizationId = c.get("organization").id;
      const before = await db.query.roomType.findFirst({
        where: {
          id: c.req.param("roomTypeId"),
          property: { organizationId },
        },
        with: { images: { with: { file: true } } },
      });
      if (!before) return notFound(c, "Room type not found.");
      if (imageIds) {
        const files = await db.query.file.findMany({
          where: { id: { in: imageIds }, organizationId },
        });
        if (files.length !== imageIds.length) {
          return notFound(c, "File not found.");
        }
      }

      const row = await db.transaction(async (tx) => {
        const [updated] = await tx
          .update(roomType)
          .set({ ...values, updatedAt: new Date() })
          .where(eq(roomType.id, before.id))
          .returning();
        if (imageIds) {
          await tx
            .delete(roomTypeImage)
            .where(eq(roomTypeImage.roomTypeId, before.id));
          if (imageIds.length > 0) {
            await tx.insert(roomTypeImage).values(
              imageIds.map((fileId, position) => ({
                roomTypeId: before.id,
                fileId,
                position,
              })),
            );
          }
        }
        return updated;
      });

      if (imageIds) {
        for (const image of before.images) {
          await removeUnusedImage(image.file);
        }
      }
      return ok(c, row, "Saved.");
    },
  )
  .delete("/:roomTypeId", async (c) => {
    const found = await db.query.roomType.findFirst({
      where: {
        id: c.req.param("roomTypeId"),
        property: { organizationId: c.get("organization").id },
      },
      with: { images: { with: { file: true } } },
    });
    if (!found) return notFound(c, "Room type not found.");

    await db.delete(roomType).where(eq(roomType.id, found.id));
    for (const image of found.images) await removeUnusedImage(image.file);
    return ok(c, found.id, "Deleted.");
  });
