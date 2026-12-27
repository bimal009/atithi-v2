import { zValidator } from "@hono/zod-validator";
import { addDays } from "date-fns";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { PLANS, TRIAL_DAYS } from "@/features/plans/api/plans";
import { createSubscriptionSchema } from "@/features/plans/schema";
import {
  requireAuth,
  requireOrganization,
  requireRole,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, ok, paginated } from "@/lib/api/response";
import { getCredits } from "@/lib/credits";
import { VAT_RATE } from "@/lib/constants";
import { db } from "@/lib/db/db";
import { creditUsage, organization, subscription } from "@/lib/db/schema";
import { PageQuerySchema } from "@/lib/types/schema/responses";

export const subscriptionRoutes = new Hono<{
  Variables: OrganizationVariables;
}>()
  // No plan check here, because this is where a hotel pays.
  .use(requireAuth, requireOrganization, requireRole("Owner", "Admin"))
  .get("/current", async (c) => {
    const { id: organizationId, createdAt } = c.get("organization");
    const now = new Date();
    const found = await db.query.organization.findFirst({
      where: { id: organizationId },
      columns: { id: true },
      with: {
        subscriptions: {
          where: {
            OR: [
              { status: "pending" },
              { status: "active", startsAt: { lte: now }, endsAt: { gt: now } },
            ],
          },
          orderBy: { createdAt: "desc" },
        },
        properties: {
          columns: { id: true },
          with: { rooms: { columns: { id: true } } },
        },
        members: { columns: { id: true } },
      },
    });
    if (!found) return notFound(c, "Organization not found.");
    return ok(c, {
      credits: await getCredits(organizationId),
      limits: c.get("plan")?.limits ?? null,
      active:
        found.subscriptions.find((item) => item.status === "active") ?? null,
      pending:
        found.subscriptions.find((item) => item.status === "pending") ?? null,
      trialEndsAt: addDays(createdAt, TRIAL_DAYS),
      used: {
        properties: found.properties.length,
        rooms: found.properties.reduce(
          (sum, item) => sum + item.rooms.length,
          0,
        ),
        members: found.members.length,
      },
    });
  })
  .get(
    "/credits",
    zValidator("query", PageQuerySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { page, limit } = c.req.valid("query");
      const organizationId = c.get("organization").id;
      const rows = await db.query.creditUsage.findMany({
        where: { organizationId },
        with: { property: { columns: { name: true } } },
        orderBy: { createdAt: "desc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const total = await db.$count(
        creditUsage,
        eq(creditUsage.organizationId, organizationId),
      );
      return paginated(c, rows, { page, limit }, total);
    },
  )
  .get(
    "/",
    zValidator("query", PageQuerySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { page, limit } = c.req.valid("query");
      const organizationId = c.get("organization").id;
      const rows = await db.query.subscription.findMany({
        where: { organizationId },
        orderBy: { createdAt: "desc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const total = await db.$count(
        subscription,
        eq(subscription.organizationId, organizationId),
      );
      return paginated(c, rows, { page, limit }, total);
    },
  )
  .post(
    "/",
    zValidator("json", createSubscriptionSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const values = c.req.valid("json");
      const organizationId = c.get("organization").id;
      const plan = PLANS.find((item) => item.id === values.planId)!;
      const amount = Math.round(plan[values.period] * (1 + VAT_RATE));

      const row = await db.transaction(async (tx) => {
        await tx
          .select()
          .from(organization)
          .where(eq(organization.id, organizationId))
          .for("update");
        const waiting = await tx.query.subscription.findFirst({
          where: { organizationId, status: "pending" },
          columns: { id: true },
        });
        if (waiting) return null;
        const [inserted] = await tx
          .insert(subscription)
          .values({ ...values, organizationId, amount })
          .returning();
        return inserted;
      });
      if (!row) return conflict(c, "Your last payment is still being checked.");
      return created(c, row);
    },
  );
