import { z } from "zod"

import { MAX_VENUE_IMAGES } from "@/lib/constants"

export const priceUnits = ["Per plate", "Per day"] as const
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
  // File ids in display order, the first one is the cover.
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
  date: z.string(),
  slot: z.enum(slots, "Choose a time"),
  guests: z.number("Enter the guests").int().positive("Enter the guests"),
  advance: z.number("Enter the advance").min(0, "Enter the advance"),
})

export type VenueFormValues = z.infer<typeof createVenueSchema>
export type BookingFormValues = z.infer<typeof bookingFormSchema>

export type VenueBooking = BookingFormValues & { id: string }
