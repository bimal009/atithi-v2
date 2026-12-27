import { z } from "zod"

import { reservationFormSchema, type ReservationStatus } from "@/features/reservations/schema"
import { countNights } from "@/lib/format"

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

// A stay counts once the guest has arrived.
export function guestSummary(guest: {
  vip: boolean
  reservations: { status: ReservationStatus; checkIn: string; checkOut: string; paidAmount: number }[]
}) {
  const stays = guest.reservations.filter(
    (item) => item.status === "Checked in" || item.status === "Checked out"
  )
  const group = guest.vip ? "VIP" : stays.length > 1 ? "Returning" : "New"

  return {
    group,
    stays: stays.length,
    nights: stays.reduce((sum, item) => sum + countNights(item.checkIn, item.checkOut), 0),
    spent: guest.reservations.reduce((sum, item) => sum + item.paidAmount, 0),
    lastStay: stays.map((item) => item.checkIn).sort().at(-1),
  }
}
