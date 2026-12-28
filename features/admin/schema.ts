import { z } from "zod"

import { createSubscriptionSchema, PLAN_ID } from "@/features/plans/schema"
import { USER_ROLES } from "@/lib/db/schema/auth"
import { PageQuerySchema } from "@/lib/types/schema/responses"

export const adminListSchema = PageQuerySchema.extend({ q: z.string().trim().default("") })

export const banUserSchema = z.object({ banned: z.boolean() })
export type BanUser = z.infer<typeof banUserSchema>

export const updateHotelSchema = z.object({
  name: z.string().trim().min(2, "Enter the hotel name").max(120),
  phone: z.string().trim().min(6, "Enter the phone number").max(30),
  email: z.email("Enter a valid email"),
})
export type UpdateHotel = z.infer<typeof updateHotelSchema>

export const updateUserSchema = z.object({
  name: z.string().trim().min(2, "Enter the full name").max(120),
  role: z.enum(USER_ROLES),
})
export type UpdateUser = z.infer<typeof updateUserSchema>

export const addPlanSchema = createSubscriptionSchema
export type AddPlan = z.infer<typeof addPlanSchema>

export const updateSubscriptionSchema = z.object({
  planId: PLAN_ID,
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
