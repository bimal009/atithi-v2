import {
  PLANS,
  TRIAL_CREDITS,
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

type Organization = Pick<
  typeof organization.$inferSelect,
  "trialStartsAt" | "trialEndsAt"
> & {
  subscriptions: (typeof subscription.$inferSelect)[];
};

const planOf = (id: PlanId) => PLANS.find((plan) => plan.id === id)!;

export const currentPlan = ({
  trialStartsAt,
  trialEndsAt,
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
  return trialStartsAt && trialEndsAt && trialEndsAt > new Date()
    ? {
        startsAt: trialStartsAt,
        endsAt: trialEndsAt,
        credits: TRIAL_CREDITS,
        limits: planOf(TRIAL_PLAN),
      }
    : null;
};
