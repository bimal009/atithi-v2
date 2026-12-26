import type { InferResponseType } from "hono/client"

import { api } from "@/lib/api/client"
import { countNights } from "@/lib/format"
import type { ReservationStatus } from "@/features/reservations/schema"

import type { GuestFormValues, NoteFormValues } from "../schema"

export type GuestRow = Extract<
  InferResponseType<(typeof api.guest.property)[":propertyId"]["$get"]>,
  { success: true }
>["data"][number]

// A stay counts once the guest has arrived.
export function guestSummary(guest: {
  vip: boolean
  reservations: { status: ReservationStatus; checkIn: string; checkOut: string; paid: number }[]
}) {
  const stays = guest.reservations.filter(
    (item) => item.status === "Checked in" || item.status === "Checked out"
  )
  const group = guest.vip ? "VIP" : stays.length > 1 ? "Returning" : "New"

  return {
    group,
    stays: stays.length,
    nights: stays.reduce((sum, item) => sum + countNights(item.checkIn, item.checkOut), 0),
    spent: guest.reservations.reduce((sum, item) => sum + item.paid, 0),
    lastStay: stays.map((item) => item.checkIn).sort().at(-1),
  }
}

export async function getGuests(propertyId: string) {
  const res = await api.guest.property[":propertyId"].$get({ param: { propertyId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getGuest(guestId: string) {
  const res = await api.guest[":guestId"].$get({ param: { guestId } })
  if (res.status === 404) return null
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function createGuest(propertyId: string, values: GuestFormValues) {
  const res = await api.guest.property[":propertyId"].$post({ param: { propertyId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function setGuestVip(guestId: string, vip: boolean) {
  const res = await api.guest[":guestId"].$patch({ param: { guestId }, json: { vip } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function addGuestNote(guestId: string, values: NoteFormValues) {
  const res = await api.guest[":guestId"].note.$post({ param: { guestId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
