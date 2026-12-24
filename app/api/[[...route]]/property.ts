import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";

import {
  createPropertySchema,
  updatePropertySchema,
} from "@/features/properties/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { property } from "@/lib/db/schema";

export const propertyRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get("/", async (c) => {
    const rows = await db.query.property.findMany({
      where: { organizationId: c.get("organization").id },
      with: { cover: true },
      orderBy: { createdAt: "asc" },
    });
    return ok(c, rows);
  })
  .get("/:propertyId", async (c) => {
    const found = await db.query.property.findFirst({
      where: {
        id: c.req.param("propertyId"),
        organizationId: c.get("organization").id,
      },
      with: { cover: true },
    });
    if (!found) return notFound(c, "Property not found.");
    return ok(c, found);
  })
  .post(
    "/",
    zValidator("json", createPropertySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { coverFileId } = c.req.valid("json");
      if (coverFileId) {
        const owned = await db.query.file.findFirst({
          where: {
            id: coverFileId,
            organizationId: c.get("organization").id,
          },
        });
        if (!owned) return notFound(c, "File not found.");
      }

      const [row] = await db
        .insert(property)
        .values({
          ...c.req.valid("json"),
          organizationId: c.get("organization").id,
        })
        .returning();
      return created(c, row);
    },
  )
  .patch(
    "/:propertyId",
    zValidator("json", updatePropertySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { coverFileId } = c.req.valid("json");
      if (coverFileId) {
        const owned = await db.query.file.findFirst({
          where: {
            id: coverFileId,
            organizationId: c.get("organization").id,
          },
        });
        if (!owned) return notFound(c, "File not found.");
      }

      const [row] = await db
        .update(property)
        .set(c.req.valid("json"))
        .where(
          and(
            eq(property.id, c.req.param("propertyId")),
            eq(property.organizationId, c.get("organization").id),
          ),
        )
        .returning();
      if (!row) return notFound(c, "Property not found.");
      return ok(c, row, "Saved.");
    },
  );
