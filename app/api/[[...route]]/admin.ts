import { zValidator } from "@hono/zod-validator";
import { addDays, addMonths } from "date-fns";
import { eq, sum } from "drizzle-orm";
import { Hono } from "hono";

import {
  addHotelSchema,
  addPlanSchema,
  adminListSchema,
  banUserSchema,
  updateCreditSchema,
  updateHotelSchema,
  updateSubscriptionSchema,
  updateUserSchema,
} from "@/features/admin/schema";
import { PLANS, TOPUP_MONTHS } from "@/features/plans/api/plans";
import {
  addCreditsSchema,
  assignTrialSchema,
  reviewSubscriptionSchema,
  subscriptionListSchema,
} from "@/features/plans/schema";
import {
  requireAdmin,
  requireAuth,
  type AuthVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, ok, paginated } from "@/lib/api/response";
import { VAT_RATE } from "@/lib/constants";
import { db } from "@/lib/db/db";
import {
  credit,
  creditUsage,
  member,
  organization,
  property,
  session,
  subscription,
  user,
} from "@/lib/db/schema";

import { userFor } from "./member";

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
            trialEndsAt: true,
            panNumber: true,
            propertyCount: true,
            address: true,
          },
          with: {
            properties: { columns: { id: true } },
            // An owner we added who has not picked a password yet.
            members: { where: { role: "Owner", status: "Invited" }, columns: { inviteToken: true } },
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
  // The owner joins at once if they already have an account. A new one gets an invite link.
  .post(
    "/organization",
    zValidator("json", addHotelSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { ownerName, ownerEmail, address, ...values } = c.req.valid("json");
      const email = ownerEmail.toLowerCase();
      const taken = await db.query.organization.findFirst({
        where: { panNumber: values.panNumber },
        columns: { id: true },
      });
      if (taken) return conflict(c, "Another organization has this PAN number.");
      const joined = await db.query.member.findFirst({
        where: { email, status: "Active" },
        columns: { id: true },
      });
      if (joined) return conflict(c, "This person is already on a team. Use another email.");

      const account = await userFor(email, ownerName);
      const owned = await db.query.organization.findFirst({
        where: { ownerId: account.id },
        columns: { id: true },
      });
      if (owned) return conflict(c, "This person already owns an organization.");

      const row = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(organization)
          .values({ ...values, address: address || null, ownerId: account.id })
          .returning({ id: organization.id });
        await tx.insert(member).values({
          organizationId: inserted.id,
          name: ownerName,
          email,
          role: "Owner",
          ...(account.isClaimed
            ? { userId: account.id, status: "Active" as const }
            : { inviteToken: crypto.randomUUID() }),
        });
        return inserted;
      });
      return created(c, row);
    },
  )
  // Starts today and replaces the trial the hotel had before.
  .post(
    "/organization/:organizationId/trial",
    zValidator("json", assignTrialSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const now = new Date();
      const [row] = await db
        .update(organization)
        .set({ trialStartsAt: now, trialEndsAt: addDays(now, c.req.valid("json").days) })
        .where(eq(organization.id, c.req.param("organizationId")))
        .returning({ id: organization.id, trialEndsAt: organization.trialEndsAt });
      if (!row) return notFound(c, "Hotel not found.");
      return ok(c, row, "Saved.");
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
  )
  .patch(
    "/organization/:organizationId",
    zValidator("json", updateHotelSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { address, ...values } = c.req.valid("json");
      const taken = await db.query.organization.findFirst({
        where: { panNumber: values.panNumber, id: { ne: c.req.param("organizationId") } },
        columns: { id: true },
      });
      if (taken) return conflict(c, "Another organization has this PAN number.");
      const [row] = await db
        .update(organization)
        .set({ ...values, address: address || null })
        .where(eq(organization.id, c.req.param("organizationId")))
        .returning({ id: organization.id });
      if (!row) return notFound(c, "Hotel not found.");
      return ok(c, row.id, "Saved.");
    },
  )
  // Takes the properties, rooms, bookings and payments of the hotel with it.
  .delete("/organization/:organizationId", async (c) => {
    const [row] = await db
      .delete(organization)
      .where(eq(organization.id, c.req.param("organizationId")))
      .returning({ id: organization.id });
    if (!row) return notFound(c, "Hotel not found.");
    return ok(c, row.id, "Deleted.");
  })
  // A payment we took ourselves. The plan starts at once, or after the time already paid for.
  .post(
    "/organization/:organizationId/subscription",
    zValidator("json", addPlanSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const values = c.req.valid("json");
      const found = await db.query.organization.findFirst({
        where: { id: c.req.param("organizationId") },
        columns: { id: true },
      });
      if (!found) return notFound(c, "Hotel not found.");
      const current = await db.query.subscription.findFirst({
        where: { organizationId: found.id, status: "active", endsAt: { gt: new Date() } },
        orderBy: { endsAt: "desc" },
      });
      const startsAt = current?.endsAt ?? new Date();
      const plan = PLANS.find((item) => item.id === values.planId)!;
      const [row] = await db
        .insert(subscription)
        .values({
          ...values,
          organizationId: found.id,
          amount: Math.round(plan[values.period] * (1 + VAT_RATE)),
          status: "active",
          startsAt,
          endsAt: addMonths(startsAt, values.period === "yearly" ? 12 : 6),
        })
        .returning();
      return created(c, row);
    },
  )
  .put(
    "/subscription/:subscriptionId",
    zValidator("json", updateSubscriptionSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { endsOn, ...values } = c.req.valid("json");
      const found = await db.query.subscription.findFirst({
        where: { id: c.req.param("subscriptionId") },
      });
      if (!found) return notFound(c, "Payment not found.");
      // A payment made active here starts now, like an approved one.
      const startsAt = found.startsAt ?? (values.status === "active" ? new Date() : null);
      const endsAt = endsOn
        ? new Date(`${endsOn}T23:59:59+05:45`)
        : (found.endsAt ?? (startsAt && addMonths(startsAt, values.period === "yearly" ? 12 : 6)));
      const [row] = await db
        .update(subscription)
        .set({ ...values, startsAt, endsAt })
        .where(eq(subscription.id, found.id))
        .returning({ id: subscription.id });
      return ok(c, row.id, "Saved.");
    },
  )
  .delete("/subscription/:subscriptionId", async (c) => {
    const [row] = await db
      .delete(subscription)
      .where(eq(subscription.id, c.req.param("subscriptionId")))
      .returning({ id: subscription.id });
    if (!row) return notFound(c, "Payment not found.");
    return ok(c, row.id, "Deleted.");
  })
  .get(
    "/credit",
    zValidator("query", adminListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { page, limit, q } = c.req.valid("query");
      const where = { organization: { name: { ilike: `%${q}%` } } };
      const [rows, matches] = await Promise.all([
        db.query.credit.findMany({
          where,
          with: { organization: { columns: { name: true } } },
          orderBy: { createdAt: "desc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.credit.findMany({ where, columns: { id: true } }),
      ]);
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .patch(
    "/credit/:creditId",
    zValidator("json", updateCreditSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { amount, note, expiresOn } = c.req.valid("json");
      const found = await db.query.credit.findFirst({ where: { id: c.req.param("creditId") } });
      if (!found) return notFound(c, "Credits not found.");
      if (amount < found.used) return conflict(c, `${found.used} are already used, so the amount cannot be lower.`);
      await db
        .update(credit)
        .set({ amount, note: note || null, expiresAt: new Date(`${expiresOn}T23:59:59+05:45`) })
        .where(eq(credit.id, found.id));
      return ok(c, found.id, "Saved.");
    },
  )
  .delete("/credit/:creditId", async (c) => {
    const [row] = await db
      .delete(credit)
      .where(eq(credit.id, c.req.param("creditId")))
      .returning({ id: credit.id });
    if (!row) return notFound(c, "Credits not found.");
    return ok(c, row.id, "Deleted.");
  })
  // The ledger: one row for each time credits were spent.
  .get(
    "/ledger",
    zValidator("query", adminListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { page, limit, q } = c.req.valid("query");
      const where = { organization: { name: { ilike: `%${q}%` } } };
      const [rows, matches] = await Promise.all([
        db.query.creditUsage.findMany({
          where,
          with: {
            organization: { columns: { name: true } },
            property: { columns: { name: true } },
          },
          orderBy: { createdAt: "desc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.creditUsage.findMany({ where, columns: { id: true } }),
      ]);
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  // Removing an entry gives its credits back.
  .delete("/ledger/:usageId", async (c) => {
    const row = await db.transaction(async (tx) => {
      const [entry] = await tx
        .delete(creditUsage)
        .where(eq(creditUsage.id, c.req.param("usageId")))
        .returning();
      if (!entry) return null;
      const spent = await tx.query.credit.findMany({
        where: {
          organizationId: entry.organizationId,
          startsAt: { lte: entry.createdAt },
          expiresAt: { gt: entry.createdAt },
          used: { gt: 0 },
        },
        orderBy: { expiresAt: "desc" },
      });
      let left = entry.credits;
      for (const item of spent) {
        const back = Math.min(left, item.used);
        if (back === 0) break;
        await tx.update(credit).set({ used: item.used - back }).where(eq(credit.id, item.id));
        left -= back;
      }
      return entry;
    });
    if (!row) return notFound(c, "Entry not found.");
    return ok(c, row.id, "Deleted.");
  })
  .patch(
    "/user/:userId/details",
    zValidator("json", updateUserSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const values = c.req.valid("json");
      const found = await db.query.user.findFirst({
        where: { id: c.req.param("userId") },
        columns: { id: true, role: true },
      });
      if (!found) return notFound(c, "User not found.");
      if (found.id === c.get("session").user.id && values.role !== found.role) {
        return conflict(c, "You cannot change your own role.");
      }
      await db.update(user).set(values).where(eq(user.id, found.id));
      return ok(c, found.id, "Saved.");
    },
  )
  // A hotel owned by this person is deleted with them.
  .delete("/user/:userId", async (c) => {
    const found = await db.query.user.findFirst({
      where: { id: c.req.param("userId") },
      columns: { id: true, role: true },
    });
    if (!found) return notFound(c, "User not found.");
    if (found.role === "admin") return conflict(c, "An admin cannot be deleted. Change the role first.");
    await db.delete(user).where(eq(user.id, found.id));
    return ok(c, found.id, "Deleted.");
  });
