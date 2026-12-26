import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { createMemberSchema, updateMemberSchema } from "@/features/member/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { member } from "@/lib/db/schema";

type Where = NonNullable<NonNullable<Parameters<typeof db.query.member.findMany>[0]>["where"]>;

export const memberRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get(
    "/",
    zValidator(
      "query",
      PageQuerySchema.extend({
        q: z.string().trim().default(""),
        role: z.string().default("All"),
      }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    async (c) => {
      const { page, limit, q, role } = c.req.valid("query");
      const where: Where = { organizationId: c.get("organization").id };
      if (q) where.name = { ilike: `%${q}%` };
      if (role !== "All") where.role = role as typeof member.$inferSelect.role;
      const rows = await db.query.member.findMany({
        where,
        with: { property: true },
        orderBy: { createdAt: "asc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const matches = await db.query.member.findMany({ where, columns: { id: true } });
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .post(
    "/",
    zValidator("json", createMemberSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const values = c.req.valid("json");
      const organizationId = c.get("organization").id;
      const email = values.email.toLowerCase();
      const propertyId = values.propertyId || null;
      if (email === c.get("session").user.email.toLowerCase()) {
        return conflict(c, "You are the owner, so you are already on the team.");
      }
      if (propertyId) {
        const found = await db.query.property.findFirst({
          where: { id: propertyId, organizationId },
        });
        if (!found) return notFound(c, "Property not found.");
      }

      const [row] = await db
        .insert(member)
        .values({ ...values, email, propertyId, organizationId })
        .returning();
      return created(c, row);
    },
  )
  .patch(
    "/:memberId",
    zValidator("json", updateMemberSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const values = c.req.valid("json");
      const organizationId = c.get("organization").id;
      const before = await db.query.member.findFirst({
        where: { id: c.req.param("memberId"), organizationId },
      });
      if (!before) return notFound(c, "Member not found.");
      if (before.role === "Owner") return conflict(c, "The owner cannot be changed.");
      if (values.propertyId) {
        const found = await db.query.property.findFirst({
          where: { id: values.propertyId, organizationId },
        });
        if (!found) return notFound(c, "Property not found.");
      }

      const [row] = await db
        .update(member)
        .set({
          role: values.role,
          propertyId: values.propertyId === "" ? null : values.propertyId,
          updatedAt: new Date(),
        })
        .where(eq(member.id, before.id))
        .returning();
      return ok(c, row, "Saved.");
    },
  )
  .delete("/:memberId", async (c) => {
    const found = await db.query.member.findFirst({
      where: { id: c.req.param("memberId"), organizationId: c.get("organization").id },
    });
    if (!found) return notFound(c, "Member not found.");
    if (found.role === "Owner") return conflict(c, "The owner cannot be removed.");

    await db.delete(member).where(eq(member.id, found.id));
    return ok(c, found.id, "Deleted.");
  });
