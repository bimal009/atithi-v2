import { z } from "zod"


export const adjustments = [
  "Less a percentage",
  "Plus a percentage",
  "Less an amount",
  "Plus an amount",
] as const
export const cancellationRules = [
  "Free until 48 hours before",
  "Free until 7 days before",
  "No refund after booking",
] as const
export const paymentRules = [
  "Pay at property",
  "30% deposit",
  "100% when booking",
] as const
export const priceModes = [
  "Follow another plan",
  "Set a separate price for each room type",
] as const

export const ratePlanFormSchema = z.object({
  name: z.string().min(2, "Enter a name"),
  priceMode: z.enum(priceModes),
  adjustment: z.enum(adjustments),
  amount: z.number("Enter a number").min(0, "Enter 0 or more"),
  cancellation: z.enum(cancellationRules),
  payment: z.enum(paymentRules),
  breakfast: z.boolean(),
  minNights: z.number("Enter a number").int().min(1, "At least 1"),
  active: z.boolean(),
})

export type RatePlanFormValues = z.infer<typeof ratePlanFormSchema>
export type RatePlan = RatePlanFormValues & { id: string }

export const availabilityFormSchema = z
  .object({
    roomTypeId: z.string().min(1, "Choose a room type"),
    from: z.iso.date("Choose a date"),
    to: z.iso.date("Choose a date"),
    price: z.number("Enter a price").positive("Enter a price"),
    minNights: z.number("Enter a number").int().min(1, "At least 1"),
  })
  .refine((values) => values.to >= values.from, {
    path: ["to"],
    message: "Must be the same day or later",
  })

export type AvailabilityFormValues = z.infer<typeof availabilityFormSchema>

export type AvailabilityDay = {
  date: string
  free: number
  price: number
  minNights: number
}
