import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { isOrganizationWide } from "@/features/member/permissions";
import { createMemberSchema, propertyRoles, teamRoles, updateMemberSchema } from "@/features/member/schema";
import {
  requireAuth,
  requireAccess,
  requireOrganization,
  requirePlan,
  requireRole,
  type AccessVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, ok, paginated, planLimit } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { currentPlan, currentSubscription } from "@/lib/plan";
import { member, memberProperty } from "@/lib/db/schema";

type Where = NonNullable<NonNullable<Parameters<typeof db.query.member.findMany>[0]>["where"]>;

export const memberRoutes = new Hono<{ Variables: AccessVariables }>()
  .use(requireAuth)
  // Who the signed in person is and what they may do. Null before they have a team.
  .get("/me", async (c) => {
    const found = await db.query.member.findFirst({
      where: { userId: c.get("session").user.id, status: "Active" },
      columns: { id: true, role: true },
      with: {
        properties: { columns: { propertyId: true, role: true } },
        organization: { with: { subscriptions: currentSubscription() } },
      },
    });
    if (!found) return ok(c, null);
    const { organization, ...person } = found;
    return ok(c, {
      ...person,
      organization: { name: organization.name, phone: organization.phone },
      planEnded: !currentPlan(organization),
    });
  })
  .get("/invite/:token", async (c) => {
    const found = await db.query.member.findFirst({
      where: { inviteToken: c.req.param("token") },
      columns: { name: true },
      with: { organization: { columns: { name: true } } },
    });
    if (!found) return notFound(c, "This invite was used or removed.");
    return ok(c, found);
  })
  .post("/invite/:token", async (c) => {
    const { id: userId } = c.get("session").user;
    const existing = await db.query.member.findFirst({
      where: { userId, status: "Active" },
      columns: { id: true },
    });
    if (existing) return conflict(c, "This account is already on a team. Use another email.");
    const [row] = await db
      .update(member)
      .set({ userId, status: "Active", inviteToken: null })
      .where(eq(member.inviteToken, c.req.param("token")))
      .returning({ id: member.id });
    if (!row) return notFound(c, "This invite was used or removed.");
    return ok(c, row, "Welcome.");
  })
  .use(requireOrganization, requirePlan)
  .get(
    "/",
    requireAccess("staff"),
    zValidator(
      "query",
      PageQuerySchema.extend({
        q: z.string().trim().default(""),
        role: z.enum([...teamRoles, ...propertyRoles]).optional(),
        propertyId: z.string().optional(),
      }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    async (c) => {
      const { page, limit, q, role, propertyId } = c.req.valid("query");
      const { organizationId, role: ownRole } = c.get("member");
      const where: Where = { organizationId };
      if (q) where.name = { ilike: `%${q}%` };
      if (role === "Owner" || role === "Admin") where.role = role;
      else if (role) where.properties = { role, ...(propertyId && { propertyId }) };
      // Owners and admins work at every property, so they are on each one.
      const wide = { role: { ne: "Member" as const } };
      // A manager sees the people of their own properties.
      if (!isOrganizationWide(ownRole)) where.OR = [wide, { properties: { property: c.get("access") } }];
      if (propertyId) where.AND = [{ OR: [wide, { properties: { propertyId } }] }];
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
        // Anyone with the token can join, so only people who may invite see it.
        rows.map((row) => ({ ...row, inviteToken: isOrganizationWide(ownRole) ? row.inviteToken : null })),
        { page, limit },
        matches.length,
      );
    },
  )
  .use(requireRole("Owner", "Admin"))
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
      const { members } = c.get("plan")!.limits;
      const total = await db.$count(member, eq(member.organizationId, organizationId));
      if (total >= members) return planLimit(c, members, "team members");

      const properties = values.role === "Member" ? values.properties : [];
      const found = await db.query.property.findMany({
        where: { id: { in: properties.map((item) => item.propertyId) }, organizationId },
        columns: { id: true },
      });
      if (found.length !== properties.length) return notFound(c, "Property not found.");

      const row = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(member)
          .values({
            name: values.name,
            email,
            role: values.role,
            organizationId,
            inviteToken: crypto.randomUUID(),
          })
          .returning();
        if (properties.length > 0) {
          await tx.insert(memberProperty).values(properties.map((item) => ({ ...item, memberId: inserted.id })));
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

      // An owner or admin needs no list, because they work at every property.
      const properties = (values.role ?? before.role) === "Member" ? values.properties : [];
      if (properties) {
        const found = await db.query.property.findMany({
          where: { id: { in: properties.map((item) => item.propertyId) }, organizationId },
          columns: { id: true },
        });
        if (found.length !== properties.length) return notFound(c, "Property not found.");
      }

      const row = await db.transaction(async (tx) => {
        const [updated] = await tx
          .update(member)
          .set({
            role: values.role,
            updatedAt: new Date(),
          })
          .where(eq(member.id, before.id))
          .returning();
        if (properties) {
          await tx.delete(memberProperty).where(eq(memberProperty.memberId, before.id));
          if (properties.length > 0) {
            await tx.insert(memberProperty).values(properties.map((item) => ({ ...item, memberId: before.id })));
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
