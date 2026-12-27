import type { InferResponseType } from "hono/client"

import { api } from "@/lib/api/client"

import type { BookingFormValues, VenueFormValues } from "../schema"

export type Venue = Extract<
  InferResponseType<(typeof api.venue)[":propertyId"]["$get"]>,
  { success: true }
>["data"][number]

export async function getVenues(propertyId: string, query: NonNullable<Parameters<(typeof api.venue)[":propertyId"]["$get"]>[0]>["query"] = {}) {
  const res = await api.venue[":propertyId"].$get({ param: { propertyId }, query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}

export async function createVenue(propertyId: string, values: VenueFormValues) {
  const res = await api.venue[":propertyId"].$post({ param: { propertyId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function updateVenue(venueId: string, values: VenueFormValues) {
  const res = await api.venue[":venueId"].$patch({ param: { venueId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function deleteVenue(venueId: string) {
  const res = await api.venue[":venueId"].$delete({ param: { venueId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getBookings(propertyId: string, query: NonNullable<Parameters<(typeof api)["venue-booking"]["property"][":propertyId"]["$get"]>[0]>["query"]) {
  const res = await api["venue-booking"].property[":propertyId"].$get({ param: { propertyId }, query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}

export async function createBooking(propertyId: string, values: BookingFormValues) {
  const res = await api["venue-booking"].property[":propertyId"].$post({ param: { propertyId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
