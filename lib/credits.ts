import "server-only";

import { addMonths, differenceInMonths, min } from "date-fns";
import { and, asc, eq, gt, lt, lte } from "drizzle-orm";

import { CREDIT_RATES } from "@/features/plans/api/plans";
import type { CreditUse } from "@/features/plans/schema";
import { db } from "@/lib/db/db";
import { credit, creditUsage } from "@/lib/db/schema";
import { currentPlan, currentSubscription } from "@/lib/plan";
export const getCredits = async (organizationId: string) => {
  const now = new Date();
  const found = await db.query.organization.findFirst({
    where: { id: organizationId },
    with: {
      subscriptions: currentSubscription(),
      credits: { where: { startsAt: { lte: now }, expiresAt: { gt: now } } },
    },
  });
  const plan = found && currentPlan(found);
  if (!plan) return null;
  const month = differenceInMonths(now, plan.startsAt);
  const startsAt = addMonths(plan.startsAt, month);
  const credits = found.credits;
  if (
    !credits.some(
      (item) =>
        item.kind === "plan" && item.startsAt.getTime() === startsAt.getTime(),
    )
  ) {
    const added = await db
      .insert(credit)
      .values({
        organizationId,
        kind: "plan",
        amount: plan.credits,
        startsAt,
        expiresAt: min([addMonths(plan.startsAt, month + 1), plan.endsAt]),
      })
      .onConflictDoNothing()
      .returning();
    credits.push(...added);
  }
  return {
    left: credits.reduce((sum, item) => sum + item.amount - item.used, 0),
    total: credits.reduce((sum, item) => sum + item.amount, 0),
  };
};
export const spendCredits = async (
  use: CreditUse,
  usage: Pick<
    typeof creditUsage.$inferInsert,
    "organizationId" | "propertyId" | "conversationId"
  >,
) => {
  const now = new Date();
  const { credits } = CREDIT_RATES[use];
  await db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(credit)
      .where(
        and(
          eq(credit.organizationId, usage.organizationId),
          lte(credit.startsAt, now),
          gt(credit.expiresAt, now),
          lt(credit.used, credit.amount),
        ),
      )
      .orderBy(asc(credit.expiresAt))
      .for("update");
    let left = credits;
    for (const row of rows) {
      if (left === 0) break;
      const taken = Math.min(left, row.amount - row.used);
      await tx
        .update(credit)
        .set({ used: row.used + taken })
        .where(eq(credit.id, row.id));
      left -= taken;
    }
    await tx
      .insert(creditUsage)
      .values({ ...usage, use, credits: credits - left });
  });
};
