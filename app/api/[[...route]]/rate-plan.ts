import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { ratePlanSchema } from "@/features/rates/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { ratePlan } from "@/lib/db/schema";

export const ratePlanRoutes = new Hono<{ Variables: OrganizationVariables }>()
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

      const rows = await db.query.ratePlan.findMany({
        where: { propertyId },
        with: { roomTypes: true },
        orderBy: { createdAt: "asc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const total = await db.$count(ratePlan, eq(ratePlan.propertyId, propertyId));
      return paginated(c, rows, { page, limit }, total);
    },
  )
  .post(
    "/:propertyId",
    zValidator("json", ratePlanSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const propertyId = c.req.param("propertyId");
      const { validFrom, validTo, ...values } = c.req.valid("json");
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId: c.get("organization").id },
      });
      if (!found) return notFound(c, "Property not found.");

      const [row] = await db
        .insert(ratePlan)
        .values({
          ...values,
          validFrom: validFrom || null,
          validTo: validTo || null,
          propertyId,
        })
        .returning();
      return created(c, row);
    },
  )
  .patch(
    "/:ratePlanId",
    zValidator("json", ratePlanSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { validFrom, validTo, ...values } = c.req.valid("json");
      const before = await db.query.ratePlan.findFirst({
        where: {
          id: c.req.param("ratePlanId"),
          property: { organizationId: c.get("organization").id },
        },
      });
      if (!before) return notFound(c, "Rate plan not found.");

      const [row] = await db
        .update(ratePlan)
        .set({
          ...values,
          validFrom: validFrom || null,
          validTo: validTo || null,
          updatedAt: new Date(),
        })
        .where(eq(ratePlan.id, before.id))
        .returning();
      return ok(c, row, "Saved.");
    },
  )
  .delete("/:ratePlanId", async (c) => {
    const found = await db.query.ratePlan.findFirst({
      where: {
        id: c.req.param("ratePlanId"),
        property: { organizationId: c.get("organization").id },
      },
    });
    if (!found) return notFound(c, "Rate plan not found.");

    await db.delete(ratePlan).where(eq(ratePlan.id, found.id));
    return ok(c, found.id, "Deleted.");
  });
