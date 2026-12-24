import { z } from "zod"

import { CHANNELS, type Channel } from "@/lib/constants"

export const reservationStatuses = [
  "Pending",
  "Confirmed",
  "Checked in",
  "Checked out",
  "Cancelled",
] as const

export const reservationSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  guest: z.string(),
  phone: z.string(),
  country: z.string(),
  adults: z.number(),
  children: z.number(),
  roomType: z.string(),
  room: z.number().nullable(),
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
  channel: z.enum(Object.keys(CHANNELS) as [Channel, ...Channel[]]),
  status: z.enum(reservationStatuses),
  total: z.number(),
  paid: z.number(),
})

export type Reservation = z.infer<typeof reservationSchema>
export type ReservationStatus = Reservation["status"]

export const nationalities = ["Nepali", "Indian", "British", "French", "Other"] as const
export const bookingSources = ["Phone", "Walk-in", "WhatsApp", "Messenger", "Instagram"] as const
export const depositOptions = ["Cash at desk", "No deposit"] as const
export const ratePlanNames = ["Room only", "Bed and breakfast", "Non-refundable"] as const

export const reservationFormSchema = z
  .object({
    checkIn: z.iso.date("Choose a date"),
    checkOut: z.iso.date("Choose a date"),
    adults: z.number("Enter a number").int().min(1, "At least 1 adult"),
    children: z.number("Enter a number").int().min(0),
    roomTypeId: z.string().min(1, "Choose a room"),
    ratePlan: z.enum(ratePlanNames),
    guest: z.string().min(2, "Enter the guest name"),
    phone: z
      .string()
      .regex(/^\+?[\d\s-]{10,20}$/, "Enter a full mobile number with the country code"),
    email: z.union([z.literal(""), z.email("Enter a valid email")]),
    nationality: z.enum(nationalities),
    note: z.string(),
    source: z.enum(bookingSources),
    deposit: z.enum(depositOptions),
    sendConfirmation: z.boolean(),
  })
  .refine((values) => values.checkOut > values.checkIn, {
    path: ["checkOut"],
    message: "Check-out must be after check-in",
  })

export type ReservationFormValues = z.infer<typeof reservationFormSchema>
