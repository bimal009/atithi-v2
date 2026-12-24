import { delay } from "@/lib/delay"

import type { AvailabilityFormValues, RatePlan, RatePlanFormValues } from "../schema"
import { availability, ratePlans } from "./data"

export const getRatePlans = () => delay([...ratePlans])

export const getRatePlan = (ratePlanId: string) =>
  delay(ratePlans.find((plan) => plan.id === ratePlanId) ?? null)

export function saveRatePlan(
  ratePlanId: string | undefined,
  values: RatePlanFormValues
) {
  const existing = ratePlans.find((plan) => plan.id === ratePlanId)
  if (existing) return delay(Object.assign(existing, values))

  const created: RatePlan = {
    ...values,
    id: values.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  }
  ratePlans.push(created)
  return delay(created)
}

export const getAvailability = () => delay({ ...availability })

export function updateAvailability(values: AvailabilityFormValues) {
  availability[values.roomTypeId] = availability[values.roomTypeId].map((day) =>
    day.date >= values.from && day.date <= values.to
      ? { ...day, price: values.price, minNights: values.minNights }
      : day
  )
  return delay({ ...availability })
}

// What a guest pays per night on a plan, starting from the room only price.
export function planPrice(
  plan: Pick<RatePlan, "priceMode" | "adjustment" | "amount">,
  rate: number
) {
  if (plan.priceMode !== "Follow another plan") return rate
  const change = plan.adjustment.endsWith("percentage")
    ? (rate * plan.amount) / 100
    : plan.amount
  return plan.adjustment.startsWith("Less") ? rate - change : rate + change
}
