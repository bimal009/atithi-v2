import { z } from "zod"

import { MAX_VENUE_IMAGES } from "@/lib/constants"
import { PageQuerySchema } from "@/lib/types/schema/responses"

export const priceUnits = [
  "Per plate",
  "Per person",
  "Per hour",
  "Per 6 hours",
  "Per half day",
  "Per day",
  "Per event",
] as const
export const slots = ["Morning", "Evening", "Full day"] as const
export const occasions = [
  "Wedding",
  "Reception",
  "Bratabandha",
  "Birthday",
  "Meeting",
  "Other",
] as const

export const venueSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  name: z.string().min(2, "Enter the venue name"),
  description: z.string().max(300, "Keep it under 300 characters"),
  imageIds: z.array(z.string()).max(MAX_VENUE_IMAGES),
  capacity: z.number("Enter the capacity").int().positive("Enter the capacity"),
  price: z.number("Enter a price").int().positive("Enter a price"),
  priceUnit: z.enum(priceUnits, "Choose how you charge"),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export type VenueRecord = z.infer<typeof venueSchema>

export const createVenueSchema = venueSchema.pick({
  name: true,
  description: true,
  imageIds: true,
  capacity: true,
  price: true,
  priceUnit: true,
})

export const updateVenueSchema = createVenueSchema.partial()

export const bookingFormSchema = z.object({
  venueId: z.string().min(1, "Choose a venue"),
  customer: z.string().min(2, "Enter the customer name"),
  phone: z.string().regex(/^[\d-]{8,12}$/, "Enter a valid phone number"),
  occasion: z.enum(occasions, "Choose an occasion"),
  date: z.iso.date("Choose a date"),
  slot: z.enum(slots, "Choose a time"),
  guests: z.number("Enter the guests").int().positive("Enter the guests"),
  advance: z.number("Enter the advance").min(0, "Enter the advance"),
  // Only asked for venues charged by time.
  hours: z.number("Enter the hours").int().min(1, "Enter the hours").max(24, "Up to 24 hours").nullish(),
})

export type VenueFormValues = z.infer<typeof createVenueSchema>
export type BookingFormValues = z.infer<typeof bookingFormSchema>

export const venueListSchema = PageQuerySchema.extend({ q: z.string().trim().default("") })

export const venueBookingSchema = bookingFormSchema.extend({
  id: z.string(),
  propertyId: z.string(),
  total: z.number().int(),
  createdAt: z.date(),
})

export const bookingListSchema = PageQuerySchema.extend({
  q: z.string().trim().default(""),
})

/** The hall charge. Only plates, people and hours are counted, the rest is one price. */
export function venueTotal(
  venue: Pick<VenueRecord, "price" | "priceUnit">,
  { guests, hours }: Pick<BookingFormValues, "guests" | "hours">,
) {
  switch (venue.priceUnit) {
    case "Per plate":
    case "Per person":
      return venue.price * guests
    case "Per hour":
      return venue.price * (hours ?? 1)
    case "Per 6 hours":
      return venue.price * Math.ceil((hours ?? 6) / 6)
    default:
      return venue.price
  }
}
