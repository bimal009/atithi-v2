import type { InferResponseType } from "hono/client"

import { api } from "@/lib/api/client"

import type { GuestFormValues, NoteFormValues } from "../schema"

export type GuestRow = Extract<
  InferResponseType<(typeof api.guest.property)[":propertyId"]["$get"]>,
  { success: true }
>["data"][number]

export async function getGuests(propertyId: string, query: NonNullable<Parameters<(typeof api.guest.property)[":propertyId"]["$get"]>[0]>["query"] = {}) {
  const res = await api.guest.property[":propertyId"].$get({ param: { propertyId }, query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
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
