import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { ratePlanSchema } from "@/features/rates/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { ratePlan } from "@/lib/db/schema";

export const ratePlanRoutes = new Hono<{ Variables: OrganizationVariables }>()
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

      const rows = await db.query.ratePlan.findMany({
        where: { propertyId },
        with: { roomTypes: true },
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
    zValidator("json", ratePlanSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { propertyId } = c.req.valid("query");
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
