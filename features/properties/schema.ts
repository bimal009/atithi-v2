import { z } from "zod"

export const propertyTypes = [
  "Hotel",
  "Resort",
  "Guest house",
  "Boutique hotel",
  "Homestay",
  "Lodge",
  "Villa",
  "Apartment",
] as const

export const districts = [
  "Kaski",
  "Kathmandu",
  "Lalitpur",
  "Chitwan",
  "Rupandehi",
] as const

export const propertySchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(propertyTypes),
  status: z.enum(["Live", "Setup"]),
  city: z.string(),
  address: z.string(),
  district: z.enum(districts),
  phone: z.string(),
  email: z.string(),
  description: z.string(),
  image: z.string(),
  rooms: z.number(),
  occupied: z.number(),
  arrivals: z.number(),
  departures: z.number(),
  averageRate: z.number(),
  revenue: z.number(),
  manager: z.string().nullable(),
})

export type Property = z.infer<typeof propertySchema>

export const propertyFormSchema = z.object({
  name: z.string().min(2, "Enter the property name"),
  type: z.enum(propertyTypes, "Choose a type"),
  address: z.string().min(3, "Enter the street and ward"),
  district: z.enum(districts, "Choose a district"),
  phone: z.string().regex(/^[\d-]{8,12}$/, "Enter a valid phone number"),
  email: z.email("Enter a valid email"),
  description: z.string().max(300, "Keep it under 300 characters"),
})

export type PropertyFormValues = z.infer<typeof propertyFormSchema>
