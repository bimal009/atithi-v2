import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import {
  createVenueSchema,
  updateVenueSchema,
} from "@/features/venues/schema";
import { removeUnusedImage } from "@/lib/api/image";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { venue, venueImage } from "@/lib/db/schema";

export const venueRoutes = new Hono<{ Variables: OrganizationVariables }>()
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

      const rows = await db.query.venue.findMany({
        where: { propertyId },
        with: {
          images: { with: { file: true }, orderBy: { position: "asc" } },
        },
        orderBy: { createdAt: "asc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const total = await db.$count(venue, eq(venue.propertyId, propertyId));
      return paginated(c, rows, { page, limit }, total);
    },
  )
  .post(
    "/:propertyId",
    zValidator("json", createVenueSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const propertyId = c.req.param("propertyId");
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
          .insert(venue)
          .values({ ...values, propertyId })
          .returning();
        if (imageIds.length > 0) {
          await tx.insert(venueImage).values(
            imageIds.map((fileId, position) => ({
              venueId: inserted.id,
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
    "/:venueId",
    zValidator("json", updateVenueSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { imageIds, ...values } = c.req.valid("json");
      const organizationId = c.get("organization").id;
      const before = await db.query.venue.findFirst({
        where: {
          id: c.req.param("venueId"),
          property: { organizationId },
        },
        with: { images: { with: { file: true } } },
      });
      if (!before) return notFound(c, "Venue not found.");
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
          .update(venue)
          .set({ ...values, updatedAt: new Date() })
          .where(eq(venue.id, before.id))
          .returning();
        if (imageIds) {
          await tx.delete(venueImage).where(eq(venueImage.venueId, before.id));
          if (imageIds.length > 0) {
            await tx.insert(venueImage).values(
              imageIds.map((fileId, position) => ({
                venueId: before.id,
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
  .delete("/:venueId", async (c) => {
    const found = await db.query.venue.findFirst({
      where: {
        id: c.req.param("venueId"),
        property: { organizationId: c.get("organization").id },
      },
      with: { images: { with: { file: true } } },
    });
    if (!found) return notFound(c, "Venue not found.");

    await db.delete(venue).where(eq(venue.id, found.id));
    for (const image of found.images) await removeUnusedImage(image.file);
    return ok(c, found.id, "Deleted.");
  });
