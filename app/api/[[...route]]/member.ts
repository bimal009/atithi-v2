import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { auth } from "@/auth";
import { claimInviteSchema } from "@/features/auth/schema";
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
import { member, memberProperty, user } from "@/lib/db/schema";

type Where = NonNullable<NonNullable<Parameters<typeof db.query.member.findMany>[0]>["where"]>;

// The account with this email. A new one gets a password nobody knows, and is
// unclaimed until the invited person picks their own.
export async function userFor(email: string, name: string) {
  const found = await db.query.user.findFirst({
    where: { email },
    columns: { id: true, isClaimed: true },
  });
  if (found) return found;
  const { internalAdapter, password } = await auth.$context;
  // The adapter, not signUpEmail, which would sign the inviter in as this person.
  const created = await internalAdapter.createUser({ email, name, emailVerified: false, isClaimed: false }, { method: "admin" });
  await internalAdapter.linkAccount({
    userId: created.id,
    providerId: "credential",
    accountId: created.id,
    password: await password.hash(crypto.randomUUID()),
  });
  return { id: created.id, isClaimed: false };
}

export const memberRoutes = new Hono<{ Variables: AccessVariables }>()
  // The two invite routes come before requireAuth: the invited person has no password yet.
  .get("/invite/:token", async (c) => {
    const found = await db.query.member.findFirst({
      where: { inviteToken: c.req.param("token") },
      columns: { name: true, email: true },
      with: { organization: { columns: { name: true } } },
    });
    if (!found) return notFound(c, "This invite was used or removed.");
    const account = await db.query.user.findFirst({
      where: { email: found.email },
      columns: { isClaimed: true },
    });
    return ok(c, { ...found, needsPassword: !account?.isClaimed });
  })
  .post(
    "/invite/:token/claim",
    zValidator("json", claimInviteSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const token = c.req.param("token");
      const invited = await db.query.member.findFirst({ where: { inviteToken: token } });
      if (!invited) return notFound(c, "This invite was used or removed.");
      const account = await userFor(invited.email, invited.name);
      // Never set the password of an account somebody already uses.
      if (account.isClaimed) return conflict(c, "You already have an account. Log in to join.");

      const { internalAdapter, password } = await auth.$context;
      const hash = await password.hash(c.req.valid("json").password);
      // The token is used up first, so only one request can set the password.
      const [row] = await db
        .update(member)
        .set({ userId: account.id, status: "Active", inviteToken: null })
        .where(eq(member.inviteToken, token))
        .returning({ id: member.id });
      if (!row) return notFound(c, "This invite was used or removed.");
      await internalAdapter.updatePassword(account.id, hash);
      await db.update(user).set({ isClaimed: true }).where(eq(user.id, account.id));
      return ok(c, { email: invited.email }, "Welcome.");
    },
  )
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

      await userFor(email, values.name);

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
