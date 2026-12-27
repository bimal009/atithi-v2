import { differenceInCalendarDays, parseISO } from "date-fns"
import { z } from "zod"


export const mealPlans = ["EP", "CP", "MAP", "AP"] as const
export const cancelFees = ["first_night", "full_stay"] as const

export const ratePlanSchema = z
  .object({
    name: z.string().min(2, "Enter a name"),
    description: z.string().max(300, "Keep it under 300 characters"),
    active: z.boolean(),
    mealPlan: z.enum(mealPlans, "Choose the meals"),
    extraPerNight: z.number("Enter a price").int().min(0, "Enter 0 or more"),
    discountPercent: z.number("Enter a percentage").int().min(0, "0 to 100").max(100, "0 to 100"),
    taxIncluded: z.boolean(),
    minNights: z.number("Enter a number").int().min(1, "At least 1"),
    // Empty means no limit.
    maxNights: z.number().int().min(1, "At least 1").nullable(),
    minAdvanceDays: z.number().int().min(0, "Enter 0 or more").nullable(),
    maxAdvanceDays: z.number().int().min(0, "Enter 0 or more").nullable(),
    // An empty string means always on sale.
    validFrom: z.union([z.iso.date(), z.literal("")]),
    validTo: z.union([z.iso.date(), z.literal("")]),
    weekdays: z.array(z.number().int().min(0).max(6)),
    refundable: z.boolean(),
    // Empty when non-refundable.
    freeCancelHours: z.number().int().min(0, "Enter 0 or more").nullable(),
    lateCancelFee: z.enum(cancelFees, "Choose a fee"),
    noShowFee: z.enum(cancelFees, "Choose a fee"),
    depositPercent: z.number("Enter a percentage").int().min(0, "0 to 100").max(100, "0 to 100"),
  })
  .refine((values) => !values.refundable || values.freeCancelHours !== null, {
    path: ["freeCancelHours"],
    message: "Enter the hours",
  })
  .refine((values) => values.maxNights === null || values.maxNights >= values.minNights, {
    path: ["maxNights"],
    message: "Cannot be lower than the minimum",
  })
  .refine((values) => !values.validFrom || !values.validTo || values.validTo >= values.validFrom, {
    path: ["validTo"],
    message: "Must be the same day or later",
  })

export type RatePlanFormValues = z.infer<typeof ratePlanSchema>

export const priceFormSchema = z
  .object({
    roomTypeId: z.string().min(1, "Choose a room type"),
    from: z.iso.date("Choose a date"),
    to: z.iso.date("Choose a date"),
    weekdays: z.array(z.number().int().min(0).max(6)),
    // Empty removes the date price, so the room type price applies again.
    price: z.number().int().positive("Enter a price").nullable(),
  })
  .refine((values) => values.to >= values.from, {
    path: ["to"],
    message: "Must be the same day or later",
  })
  .refine((values) => differenceInCalendarDays(parseISO(values.to), parseISO(values.from)) <= 366, {
    path: ["to"],
    message: "Choose a year or less",
  })

export type PriceFormValues = z.infer<typeof priceFormSchema>

export type AvailabilityDay = {
  date: string
  free: number
  price: number
  minNights: number
}
