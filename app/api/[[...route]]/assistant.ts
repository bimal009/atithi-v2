import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import { createAssistantSchema, defaultAssistant } from "@/features/assistant/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { notFound, ok } from "@/lib/api/response";
import { inboxMembers } from "@/lib/chat/actions/members";
import { db } from "@/lib/db/db";
import { assistant } from "@/lib/db/schema";

export const assistantRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("assistant"))
  .get("/:propertyId", requireProperty, async (c) => {
    const { id: propertyId, name } = c.get("property");
    const found = await db.query.assistant.findFirst({ where: { propertyId } });
    return ok(c, found ?? defaultAssistant(name));
  })
  .put(
    "/:propertyId",
    zValidator("json", createAssistantSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const propertyId = c.get("property").id;
      const values = c.req.valid("json");
      if (values.handOverMemberId) {
        const person = await db.query.member.findFirst({
          where: { id: values.handOverMemberId, ...inboxMembers(c.get("property")) },
          columns: { id: true },
        });
        if (!person) return notFound(c, "Member not found.");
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
