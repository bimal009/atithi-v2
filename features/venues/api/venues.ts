import type { InferResponseType } from "hono/client"

import { api } from "@/lib/api/client"
import { delay } from "@/lib/delay"

import type { BookingFormValues, VenueBooking, VenueFormValues } from "../schema"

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

const bookings: VenueBooking[] = []

export const getBookings = () =>
  delay([...bookings].sort((a, b) => a.date.localeCompare(b.date)))

export async function createBooking({ venue, values }: { venue: Venue; values: BookingFormValues }) {
  if (values.guests > venue.capacity) {
    throw new Error(`${venue.name} holds ${venue.capacity} guests`)
  }
  if ((venue.priceUnit === "Per hour" || venue.priceUnit === "Per 6 hours") && !values.hours) {
    throw new Error("Enter the hours")
  }
  const clash = bookings.some(
    (item) =>
      item.venueId === values.venueId &&
      item.date === values.date &&
      (item.slot === values.slot ||
        item.slot === "Full day" ||
        values.slot === "Full day")
  )
  if (clash) throw new Error(`${venue.name} is already booked at that time`)

  const created = { ...values, id: `VB-${101 + bookings.length}` }
  bookings.push(created)
  return delay(created)
}
