import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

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
import { created, notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import {
  ratePlanRoomType,
  roomType,
  roomTypeImage,
} from "@/lib/db/schema";

export const roomTypeRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get(
    "/:propertyId",
    zValidator("query", PageQuerySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { page, limit } = c.req.valid("query");
      const propertyId = c.req.param("propertyId");
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId: c.get("organization").id },
      });
      if (!found) return notFound(c, "Property not found.");

      const rows = await db.query.roomType.findMany({
        where: { propertyId },
        with: {
          images: { with: { file: true }, orderBy: { position: "asc" } },
          ratePlans: true,
        },
        orderBy: { createdAt: "asc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const total = await db.$count(roomType, eq(roomType.propertyId, propertyId));
      return paginated(c, rows, { page, limit }, total);
    },
  )
  .post(
    "/:propertyId",
    zValidator("json", createRoomTypeSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const propertyId = c.req.param("propertyId");
      const { imageIds, ratePlans, ...values } = c.req.valid("json");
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
      const plans = await db.query.ratePlan.findMany({
        where: {
          id: { in: ratePlans.map((plan) => plan.ratePlanId) },
          propertyId,
        },
      });
      if (plans.length !== ratePlans.length) {
        return notFound(c, "Rate plan not found.");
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
        if (ratePlans.length > 0) {
          await tx
            .insert(ratePlanRoomType)
            .values(
              ratePlans.map((plan) => ({ ...plan, roomTypeId: inserted.id })),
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
      const { imageIds, ratePlans, ...values } = c.req.valid("json");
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

      if (ratePlans) {
        const plans = await db.query.ratePlan.findMany({
          where: {
            id: { in: ratePlans.map((plan) => plan.ratePlanId) },
            propertyId: before.propertyId,
          },
        });
        if (plans.length !== ratePlans.length) {
          return notFound(c, "Rate plan not found.");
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
        if (ratePlans) {
          await tx
            .delete(ratePlanRoomType)
            .where(eq(ratePlanRoomType.roomTypeId, before.id));
          if (ratePlans.length > 0) {
            await tx
              .insert(ratePlanRoomType)
              .values(
                ratePlans.map((plan) => ({ ...plan, roomTypeId: before.id })),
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
