import { delay } from "@/lib/delay"

import type { BookingFormValues, VenueFormValues } from "../schema"
import { bookings, venues } from "./data"

export const getVenues = () => delay([...venues])

export const getBookings = () =>
  delay([...bookings].sort((a, b) => a.date.localeCompare(b.date)))

export function saveVenue(venueId: string | undefined, values: VenueFormValues) {
  const existing = venues.find((venue) => venue.id === venueId)
  if (existing) return delay(Object.assign(existing, values))

  const created = { ...values, id: crypto.randomUUID(), image: "/no-photo.svg" }
  venues.push(created)
  return delay(created)
}

export async function createBooking(values: BookingFormValues) {
  const venue = venues.find((item) => item.id === values.venueId)!
  if (values.guests > venue.capacity) {
    throw new Error(`${venue.name} holds ${venue.capacity} guests`)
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
