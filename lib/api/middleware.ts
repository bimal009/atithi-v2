import { defineMiddleware } from "hono/handler";
import { auth } from "@/auth";
import {
  allowedProperties,
  isOrganizationWide,
  type Action,
  type Part,
} from "@/features/member/permissions";
import type { TeamRole } from "@/features/member/schema";
import { db } from "@/lib/db/db";
import type {
  member,
  memberProperty,
  organization,
  property,
} from "@/lib/db/schema";
import { currentPlan, currentSubscription } from "@/lib/plan";

import {
  forbidden,
  noBusiness,
  notFound,
  subscriptionRequired,
  unauthorized,
} from "./response";

export type Session = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

export type AuthVariables = { session: Session };

type Member = typeof member.$inferSelect & {
  properties: (typeof memberProperty.$inferSelect)[];
};

export type OrganizationVariables = AuthVariables & {
  organization: typeof organization.$inferSelect;
  member: Member;
  plan: ReturnType<typeof currentPlan>;
};

type PropertyWhere = { organizationId: string; id?: { in: string[] } };

// `access` goes in `where`, so a query only finds properties the person may open.
export type AccessVariables = OrganizationVariables & { access: PropertyWhere };

export type PropertyVariables = AccessVariables & {
  property: typeof property.$inferSelect;
};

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
    // Read from the database, because the session cookie can be 5 minutes old.
    const found = await db.query.user.findFirst({
      where: { id: c.get("session").user.id, role: "admin", banned: false },
      columns: { id: true },
    });
    if (!found) return forbidden(c);
    await next();
  },
);

// Works after the plan has ended too, for paying and for the "plan ended" page.
export const requireOrganization = defineMiddleware<{
  Variables: OrganizationVariables;
}>(async (c, next) => {
  const found = await db.query.member.findFirst({
    where: { userId: c.get("session").user.id, status: "Active" },
    with: {
      properties: true,
      organization: { with: { subscriptions: currentSubscription() } },
    },
  });
  if (!found) return noBusiness(c);
  c.set("member", found);
  c.set("organization", found.organization);
  c.set("plan", currentPlan(found.organization));
  await next();
});

export const requirePlan = defineMiddleware<{
  Variables: OrganizationVariables;
}>(async (c, next) => {
  if (!c.get("plan")) return subscriptionRequired(c);
  await next();
});

export const accessTo = (
  person: Member,
  part: Part,
  action: Action = "view",
): PropertyWhere => ({
  organizationId: person.organizationId,
  ...(!isOrganizationWide(person.role) && {
    id: { in: allowedProperties(person, part, action) },
  }),
});

// Reading needs the "view" permission, everything else needs "edit".
export const requireAccess = (part: Part) =>
  defineMiddleware<{ Variables: AccessVariables }>(async (c, next) => {
    const person = c.get("member");
    const action = c.req.method === "GET" ? "view" : "edit";
    // Someone without a property yet still opens the overview. It is just empty.
    if (
      part !== "overview" &&
      !isOrganizationWide(person.role) &&
      allowedProperties(person, part, action).length === 0
    ) {
      return forbidden(c, "Your role does not allow this.");
    }
    c.set("access", accessTo(person, part, action));
    await next();
  });

export const requireProperty = defineMiddleware<{
  Variables: PropertyVariables;
}>(async (c, next) => {
  const found = await db.query.property.findFirst({
    where: { AND: [{ id: c.req.param("propertyId") }, c.get("access")] },
  });
  if (!found) return notFound(c, "Property not found.");
  c.set("property", found);
  await next();
});

export const requireRole = (...roles: [TeamRole, ...TeamRole[]]) =>
  defineMiddleware<{ Variables: OrganizationVariables }>(async (c, next) => {
    if (!roles.includes(c.get("member").role)) {
      return forbidden(c, "Only an owner or admin can do this.");
    }
    await next();
  });
