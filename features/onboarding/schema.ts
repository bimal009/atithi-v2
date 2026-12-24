import { z } from "zod"

import { propertyFormSchema } from "@/features/properties/schema"

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a time like 14:00")

export const organizationStepSchema = z.object({
  name: z.string().min(2, "Enter the registered name"),
  pan: z.string().regex(/^[\d ]{9,11}$/, "Nine digits, as on your registration"),
  phone: z.string().min(7, "Enter a phone number"),
  email: z.email("Enter a valid email"),
  size: z.enum(["Just one", "2 to 5", "6 or more"]),
})

export const roomsStepSchema = z.object({
  rooms: z
    .array(
      z.object({
        name: z.string().min(2, "Enter a name"),
        count: z.number("Enter a number").int().min(1, "At least 1"),
        firstNumber: z.number("Enter a number").int().min(1, "Enter a number"),
        rate: z.number("Enter a price").positive("Enter a price"),
      })
    )
    .min(1, "Add at least one room type"),
})

export const bookingStepSchema = z.object({
  checkIn: time,
  checkOut: time,
  autoConfirm: z.boolean(),
  takeDeposit: z.boolean(),
  deposit: z.number("Enter a number").min(0).max(100, "100% at most"),
  freeCancellation: z.boolean(),
})

export const websiteStepSchema = z.object({
  template: z.string(),
  address: z
    .string()
    .regex(/^[a-z0-9-]{3,40}$/, "Use small letters, numbers and dashes"),
})

export const propertyStepSchema = propertyFormSchema

export type OrganizationStep = z.infer<typeof organizationStepSchema>
export type PropertyStep = z.infer<typeof propertyStepSchema>
export type RoomsStep = z.infer<typeof roomsStepSchema>
export type BookingStep = z.infer<typeof bookingStepSchema>
export type WebsiteStep = z.infer<typeof websiteStepSchema>

export type Onboarding = {
  organization: OrganizationStep
  property: PropertyStep
  rooms: RoomsStep
  booking: BookingStep
  website: WebsiteStep
}
