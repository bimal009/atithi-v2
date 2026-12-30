import { z } from "zod"

import { createOrganizationSchema } from "@/features/organization/schema"
import { createSubscriptionSchema, PLAN_ID, SUBSCRIPTION_STATUS } from "@/features/plans/schema"
import { USER_ROLES } from "@/lib/db/schema/auth"
import { PageQuerySchema } from "@/lib/types/schema/responses"

export const adminListSchema = PageQuerySchema.extend({ q: z.string().trim().default("") })

export const banUserSchema = z.object({ banned: z.boolean() })
export type BanUser = z.infer<typeof banUserSchema>

export const updateHotelSchema = createOrganizationSchema.extend({
  address: z.string().trim().max(200),
})
export type UpdateHotel = z.infer<typeof updateHotelSchema>

export const addHotelSchema = updateHotelSchema.extend({
  ownerName: z.string().trim().min(2, "Enter the owner's name").max(120),
  ownerEmail: z.email("Enter a valid email"),
})
export type AddHotel = z.infer<typeof addHotelSchema>

export const updateUserSchema = z.object({
  name: z.string().trim().min(2, "Enter the full name").max(120),
  role: z.enum(USER_ROLES),
})
export type UpdateUser = z.infer<typeof updateUserSchema>

export const addPlanSchema = createSubscriptionSchema
export type AddPlan = z.infer<typeof addPlanSchema>

export const addSubscriptionSchema = addPlanSchema.extend({
  organizationId: z.string().min(1, "Choose the organization"),
})
export type AddSubscription = z.infer<typeof addSubscriptionSchema>

export const updateSubscriptionSchema = z.object({
  planId: PLAN_ID,
  period: createSubscriptionSchema.shape.period,
  method: createSubscriptionSchema.shape.method,
  status: SUBSCRIPTION_STATUS,
  amount: z.number("Enter the amount").int().min(0, "Enter the amount"),
  reference: z.string().trim().min(4, "Enter the payment reference").max(80),
  // Empty keeps the date as it is.
  endsOn: z.union([z.literal(""), z.iso.date()]),
})
export type UpdateSubscription = z.infer<typeof updateSubscriptionSchema>

export const updateCreditSchema = z.object({
  amount: z.number("Enter the credits").int().min(0, "Enter the credits").max(100_000),
  note: z.string().trim().max(200),
  expiresOn: z.iso.date("Choose a date"),
})
export type UpdateCredit = z.infer<typeof updateCreditSchema>

export const dataListSchema = PageQuerySchema.extend({ q: z.string().trim().default("") })

// A row as the form sends it: every value is text.
export const dataRowSchema = z.object({
  key: z.record(z.string(), z.string()).default({}),
  values: z.record(z.string(), z.string()).default({}),
})
export type DataRow = z.infer<typeof dataRowSchema>
