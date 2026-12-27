import { zValidator } from "@hono/zod-validator";
import { addMonths } from "date-fns";
import { eq, sum } from "drizzle-orm";
import { Hono } from "hono";

import { adminListSchema, banUserSchema } from "@/features/admin/schema";
import { TOPUP_MONTHS } from "@/features/plans/api/plans";
import {
  addCreditsSchema,
  reviewSubscriptionSchema,
  subscriptionListSchema,
} from "@/features/plans/schema";
import {
  requireAdmin,
  requireAuth,
  type AuthVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, ok, paginated } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import {
  credit,
  organization,
  property,
  session,
  subscription,
  user,
} from "@/lib/db/schema";

// For our own team. Every route needs a user whose role is admin.
export const adminRoutes = new Hono<{ Variables: AuthVariables }>()
  .use(requireAuth, requireAdmin)
  .get("/stats", async (c) => {
    const now = new Date();
    const [hotels, properties, users, pending, paying, [revenue]] =
      await Promise.all([
        db.$count(organization),
        db.$count(property),
        db.$count(user),
        db.$count(subscription, eq(subscription.status, "pending")),
        db.query.organization.findMany({
          where: {
            subscriptions: {
              status: "active",
              startsAt: { lte: now },
              endsAt: { gt: now },
            },
          },
          columns: { id: true },
        }),
        db
          .select({ total: sum(subscription.amount).mapWith(Number) })
          .from(subscription)
          .where(eq(subscription.status, "active")),
      ]);
    return ok(c, {
      hotels,
      properties,
      users,
      pending,
      paying: paying.length,
      revenue: revenue.total ?? 0,
    });
  })
  .get(
    "/subscription",
    zValidator("query", subscriptionListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { page, limit, q, status } = c.req.valid("query");
      const search = { ilike: `%${q}%` };
      const where = {
        ...(status && { status }),
        OR: [{ reference: search }, { organization: { name: search } }],
      };
      const [rows, matches] = await Promise.all([
        db.query.subscription.findMany({
          where,
          with: {
            organization: { columns: { name: true, phone: true, email: true } },
          },
          orderBy: { createdAt: "desc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.subscription.findMany({ where, columns: { id: true } }),
      ]);
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .patch(
    "/subscription/:subscriptionId",
    zValidator("json", reviewSubscriptionSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { status } = c.req.valid("json");
      const subscriptionId = c.req.param("subscriptionId");
      const row = await db.transaction(async (tx) => {
        // The lock stops two clicks from adding the time twice.
        const [found] = await tx
          .select()
          .from(subscription)
          .where(eq(subscription.id, subscriptionId))
          .for("update");
        if (!found || found.status !== "pending") return null;

        // A renewal starts when the time already paid for ends.
        const current = await tx.query.subscription.findFirst({
          where: {
            organizationId: found.organizationId,
            status: "active",
            endsAt: { gt: new Date() },
          },
          orderBy: { endsAt: "desc" },
        });
        const startsAt = current?.endsAt ?? new Date();
        const [updated] = await tx
          .update(subscription)
          .set(
            status === "active"
              ? {
                  status,
                  startsAt,
                  endsAt: addMonths(
                    startsAt,
                    found.period === "yearly" ? 12 : 6,
                  ),
                }
              : { status },
          )
          .where(eq(subscription.id, found.id))
          .returning();
        return updated;
      });
      if (!row) return conflict(c, "This payment was already reviewed.");
      return ok(c, row, "Saved.");
    },
  )
  .get(
    "/organization",
    zValidator("query", adminListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { page, limit, q } = c.req.valid("query");
      const search = { ilike: `%${q}%` };
      const where = {
        OR: [{ name: search }, { email: search }, { phone: search }],
      };
      const [rows, matches] = await Promise.all([
        db.query.organization.findMany({
          where,
          columns: {
            id: true,
            name: true,
            phone: true,
            email: true,
            createdAt: true,
          },
          with: {
            properties: { columns: { id: true } },
            // The one that ends last tells how long the hotel has paid for.
            subscriptions: {
              where: { status: "active" },
              orderBy: { endsAt: "desc" },
              limit: 1,
            },
          },
          orderBy: { createdAt: "desc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.organization.findMany({ where, columns: { id: true } }),
      ]);
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .post(
    "/organization/:organizationId/credit",
    zValidator("json", addCreditsSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const found = await db.query.organization.findFirst({
        where: { id: c.req.param("organizationId") },
        columns: { id: true },
      });
      if (!found) return notFound(c, "Hotel not found.");
      const [row] = await db
        .insert(credit)
        .values({
          ...c.req.valid("json"),
          organizationId: found.id,
          kind: "topup",
          addedBy: c.get("session").user.id,
          expiresAt: addMonths(new Date(), TOPUP_MONTHS),
        })
        .returning();
      return created(c, row);
    },
  )
  .get(
    "/user",
    zValidator("query", adminListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { page, limit, q } = c.req.valid("query");
      const search = { ilike: `%${q}%` };
      const where = { OR: [{ name: search }, { email: search }] };
      const [rows, matches] = await Promise.all([
        db.query.user.findMany({
          where,
          columns: {
            id: true,
            name: true,
            email: true,
            role: true,
            banned: true,
            createdAt: true,
          },
          with: { organization: { columns: { name: true } } },
          orderBy: { createdAt: "desc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.user.findMany({ where, columns: { id: true } }),
      ]);
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .patch(
    "/user/:userId",
    zValidator("json", banUserSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { banned } = c.req.valid("json");
      const found = await db.query.user.findFirst({
        where: { id: c.req.param("userId") },
        columns: { id: true, role: true },
      });
      if (!found) return notFound(c, "User not found.");
      if (found.role === "admin")
        return conflict(c, "An admin cannot be suspended.");

      await db.transaction(async (tx) => {
        await tx.update(user).set({ banned }).where(eq(user.id, found.id));
        // Signs the person out everywhere.
        if (banned)
          await tx.delete(session).where(eq(session.userId, found.id));
      });
      return ok(c, found.id, "Saved.");
    },
  );
