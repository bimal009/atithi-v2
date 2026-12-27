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
import { member, memberProperty } from "@/lib/db/schema";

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
        propertyId: z.string().optional(),
      }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    async (c) => {
      const { page, limit, q, role, propertyId } = c.req.valid("query");
      const where: Where = { organizationId: c.get("organization").id };
      if (q) where.name = { ilike: `%${q}%` };
      if (role !== "All") where.role = role as typeof member.$inferSelect.role;
      // The owner can manage every property, so they are on each one.
      if (propertyId) where.OR = [{ role: "Owner" }, { properties: { propertyId } }];
      const rows = await db.query.member.findMany({
        where,
        with: {
          properties: {
            with: { property: { columns: { id: true, name: true } } },
          },
        },
        orderBy: { createdAt: "asc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const matches = await db.query.member.findMany({ where, columns: { id: true } });
      return paginated(
        c,
        rows.map((row) => ({
          ...row,
          propertyIds: row.properties.map((link) => link.property.id),
          properties: row.properties.map((link) => link.property),
        })),
        { page, limit },
        matches.length,
      );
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
      if (email === c.get("session").user.email.toLowerCase()) {
        return conflict(c, "You are the owner, so you are already on the team.");
      }
      const propertyIds = [...new Set(values.propertyIds)];
      if (propertyIds.length > 0) {
        const found = await db.query.property.findMany({
          where: { id: { in: propertyIds }, organizationId },
          columns: { id: true },
        });
        if (found.length !== propertyIds.length) {
          return notFound(c, "Property not found.");
        }
      }

      const row = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(member)
          .values({
            name: values.name,
            email,
            role: values.role,
            propertyId: null,
            organizationId,
          })
          .returning();
        if (propertyIds.length > 0) {
          await tx.insert(memberProperty).values(
            propertyIds.map((propertyId) => ({ memberId: inserted.id, propertyId })),
          );
        }
        return inserted;
      });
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

      let propertyIds: string[] | undefined;
      if (values.propertyIds) {
        propertyIds = [...new Set(values.propertyIds)];
        if (propertyIds.length > 0) {
          const found = await db.query.property.findMany({
            where: { id: { in: propertyIds }, organizationId },
            columns: { id: true },
          });
          if (found.length !== propertyIds.length) {
            return notFound(c, "Property not found.");
          }
        }
      }

      const row = await db.transaction(async (tx) => {
        const [updated] = await tx
          .update(member)
          .set({
            role: values.role,
            propertyId: propertyIds ? null : undefined,
            updatedAt: new Date(),
          })
          .where(eq(member.id, before.id))
          .returning();
        if (propertyIds) {
          await tx.delete(memberProperty).where(eq(memberProperty.memberId, before.id));
          if (propertyIds.length > 0) {
            await tx.insert(memberProperty).values(
              propertyIds.map((propertyId) => ({ memberId: before.id, propertyId })),
            );
          }
        }
        return updated;
      });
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
