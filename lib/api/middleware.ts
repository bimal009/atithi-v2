import { defineMiddleware } from "hono/handler";
import { auth } from "@/auth";
import { db } from "@/lib/db/db";
import { member, type organization, type property } from "@/lib/db/schema";

import { forbidden, noBusiness, notFound, unauthorized } from "./response";

export type Session = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

export type AuthVariables = { session: Session };

export type OrganizationVariables = AuthVariables & {
  organization: typeof organization.$inferSelect;
};

export type PropertyVariables = OrganizationVariables & {
  property: typeof property.$inferSelect;
};

export type MemberVariables = AuthVariables & {
  member: typeof member.$inferSelect;
};

export type MemberPropertyVariables = MemberVariables & {
  property: typeof property.$inferSelect;
};

type PropertyLoadVariables = AuthVariables & {
  property: typeof property.$inferSelect;
  member?: typeof member.$inferSelect;
  organization?: typeof organization.$inferSelect;
};

type MemberRole = (typeof member.$inferSelect)["role"];

export const requireAuth = defineMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return unauthorized(c);
    if (session.user.banned) {
      return forbidden(c, "This account has been suspended. Contact support.");
    }
    c.set("session", session);
    await next();
  },
);

export const requireAdmin = defineMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    if (c.get("session").user.role !== "admin") return forbidden(c);
    await next();
  },
);

export const requireOrganization = defineMiddleware<{
  Variables: OrganizationVariables;
}>(async (c, next) => {
  const found = await db.query.organization.findFirst({
    where: { ownerId: c.get("session").user.id },
  });
  if (!found) return noBusiness(c);
  c.set("organization", found);
  await next();
});

export const requireMember = defineMiddleware<{ Variables: MemberVariables }>(
  async (c, next) => {
    const found = await db.query.member.findFirst({
      where: { userId: c.get("session").user.id, status: "Active" },
    });
    if (!found) return forbidden(c, "You are not on this team.");
    c.set("member", found);
    await next();
  },
);

export const requireProperty = defineMiddleware<{
  Variables: PropertyLoadVariables;
}>(async (c, next) => {
  const propertyId = c.req.param("propertyId");
  if (!propertyId) return notFound(c, "Property not found.");
  const organizationId =
    c.get("member")?.organizationId ?? c.get("organization")?.id;
  if (!organizationId) return notFound(c, "Property not found.");
  const found = await db.query.property.findFirst({
    where: { id: propertyId, organizationId },
  });
  if (!found) return notFound(c, "Property not found.");
  c.set("property", found);
  await next();
});

export const requireMemberProperty = defineMiddleware<{
  Variables: MemberPropertyVariables;
}>(async (c, next) => {
  const person = c.get("member");
  if (person.role !== "Owner") {
    const link = await db.query.memberProperty.findFirst({
      where: { memberId: person.id, propertyId: c.get("property").id },
      columns: { memberId: true },
    });
    if (!link) return notFound(c, "Property not found.");
  }

  await next();
});

export const requireRole = (...roles: [MemberRole, ...MemberRole[]]) =>
  defineMiddleware<{ Variables: MemberVariables }>(async (c, next) => {
    if (!roles.includes(c.get("member").role)) return forbidden(c);
    await next();
  });
