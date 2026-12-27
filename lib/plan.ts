import { addDays } from "date-fns";

import {
  PLANS,
  TRIAL_CREDITS,
  TRIAL_DAYS,
  TRIAL_PLAN,
} from "@/features/plans/api/plans";
import type { PlanId } from "@/features/plans/schema";
import type { organization, subscription } from "@/lib/db/schema";

export const currentSubscription = () => {
  const now = new Date();
  return {
    where: {
      status: "active" as const,
      startsAt: { lte: now },
      endsAt: { gt: now },
    },
    limit: 1,
  };
};

type Organization = Pick<typeof organization.$inferSelect, "createdAt"> & {
  subscriptions: (typeof subscription.$inferSelect)[];
};

const planOf = (id: PlanId) => PLANS.find((plan) => plan.id === id)!;

export const currentPlan = ({
  createdAt,
  subscriptions: [active],
}: Organization) => {
  if (active) {
    const limits = planOf(active.planId);
    return {
      startsAt: active.startsAt!,
      endsAt: active.endsAt!,
      credits: limits.credits,
      limits,
    };
  }
  const endsAt = addDays(createdAt, TRIAL_DAYS);
  return endsAt > new Date()
    ? {
        startsAt: createdAt,
        endsAt,
        credits: TRIAL_CREDITS,
        limits: planOf(TRIAL_PLAN),
      }
    : null;
};
