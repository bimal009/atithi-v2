import { z } from "zod"

import { PageQuerySchema } from "@/lib/types/schema/responses"

export const PLAN_ID = z.enum(["starter", "growth", "pro"])
export type PlanId = z.infer<typeof PLAN_ID>

export const BILLING_PERIOD = z.enum(["halfYearly", "yearly"])
export type BillingPeriod = z.infer<typeof BILLING_PERIOD>

export type Plan = {
  id: PlanId
  name: string
  description: string
  halfYearly: number
  yearly: number
  properties: number
  rooms: number
  members: number
  extraProperty: Record<BillingPeriod, number> | null
  extraRooms: number
  extraMembers: number
  credits: number
  features: string[]
  recommended: boolean
}

export const periodLabels: Record<BillingPeriod, string> = { halfYearly: "6 months", yearly: "1 year" }

export const SUBSCRIPTION_STATUS = z.enum(["pending", "active", "rejected"])
export type SubscriptionStatus = z.infer<typeof SUBSCRIPTION_STATUS>
export const subscriptionLabels = { pending: "Pending", active: "Paid", rejected: "Failed" } as const satisfies Record<SubscriptionStatus, string>

export const subscriptionMethods = ["eSewa", "Khalti", "Fonepay", "Bank transfer"] as const

export const subscriptionSchema = z.object({
  id: z.uuid(),
  organizationId: z.string(),
  planId: PLAN_ID,
  period: BILLING_PERIOD,
  amount: z.number().int(),
  method: z.enum(subscriptionMethods, "Choose how you paid"),
  reference: z.string().trim().min(4, "Enter the payment reference").max(80, "80 characters at most"),
  status: SUBSCRIPTION_STATUS,
  startsAt: z.date().nullable(),
  endsAt: z.date().nullable(),
  createdAt: z.date(),
})

export const createSubscriptionSchema = subscriptionSchema.pick({
  planId: true,
  period: true,
  method: true,
  reference: true,
})
export type CreateSubscription = z.infer<typeof createSubscriptionSchema>

export const reviewSubscriptionSchema = z.object({ status: SUBSCRIPTION_STATUS.exclude(["pending"]) })
export type ReviewSubscription = z.infer<typeof reviewSubscriptionSchema>

export const subscriptionListSchema = PageQuerySchema.extend({
  q: z.string().trim().default(""),
  status: SUBSCRIPTION_STATUS.optional(),
})

export const CREDIT_KIND = z.enum(["plan", "topup"])

export const CREDIT_USE = z.enum(["ai_reply", "sms", "whatsapp_promotion"])
export type CreditUse = z.infer<typeof CREDIT_USE>

export const assignTrialSchema = z.object({
  days: z.number("Enter the days").int().min(1, "Enter the days").max(365),
})
export type AssignTrial = z.infer<typeof assignTrialSchema>

export const addCreditsSchema = z.object({
  amount: z.number("Enter the credits").int().min(1, "Enter the credits").max(100_000),
  note: z.string().trim().min(4, "Enter the payment reference or a reason").max(200),
})
export type AddCredits = z.infer<typeof addCreditsSchema>
