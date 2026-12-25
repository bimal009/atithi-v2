import { z } from "zod"

import { reservationFormSchema } from "@/features/reservations/schema"

export const guestGroups = ["VIP", "Returning", "New"] as const

// The same rules as the guest fields on the booking form.
export const guestFormSchema = z.object({
  name: reservationFormSchema.shape.guest,
  phone: reservationFormSchema.shape.phone,
  email: reservationFormSchema.shape.email,
  nationality: reservationFormSchema.shape.nationality,
})

export type GuestFormValues = z.infer<typeof guestFormSchema>

export const noteFormSchema = z.object({
  text: z.string().min(1, "Write a note first").max(300),
})

export type NoteFormValues = z.infer<typeof noteFormSchema>

export const vipSchema = z.object({ vip: z.boolean() })
