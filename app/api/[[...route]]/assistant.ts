import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import { createAssistantSchema, defaultAssistant } from "@/features/assistant/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { assistant } from "@/lib/db/schema";

export const assistantRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get(
    "/:propertyId",
    async (c) => {
      const propertyId = c.req.param("propertyId");
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId: c.get("organization").id },
        with: { assistant: true },
      });
      if (!found) return notFound(c, "Property not found.");
      return ok(c, found.assistant ?? defaultAssistant(found.name));
    },
  )
  .put(
    "/:propertyId",
    zValidator("json", createAssistantSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const propertyId = c.req.param("propertyId");
      const values = c.req.valid("json");
      const organizationId = c.get("organization").id;
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId },
      });
      if (!found) return notFound(c, "Property not found.");
      if (values.handOverMemberId) {
        const person = await db.query.member.findFirst({
          where: { id: values.handOverMemberId, organizationId },
        });
        if (!person || (person.propertyId && person.propertyId !== propertyId)) {
          return notFound(c, "Member not found.");
        }
      }

      const [row] = await db
        .insert(assistant)
        .values({ ...values, propertyId })
        .onConflictDoUpdate({
          target: assistant.propertyId,
          set: { ...values, updatedAt: new Date() },
        })
        .returning();
      return ok(c, row, "Saved.");
    },
  );
