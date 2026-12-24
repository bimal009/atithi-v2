import type { Property } from "@/features/properties/api/properties"
import { z } from "zod"

import type { Channel } from "@/lib/constants"

export const alertSchema = z.object({
  id: z.string(),
  tone: z.enum(["danger", "warning", "normal"]),
  title: z.string(),
  description: z.string(),
  href: z.string(),
  action: z.string(),
})

export type PortfolioAlert = z.infer<typeof alertSchema>

export type NewBooking = {
  id: string
  guest: string
  property: string
  channel: Channel
  stay: string
  total: number
  time: string
}

// Sample figures until rooms and reservations have their own tables.
export type PortfolioProperty = Property & {
  rooms: number
  occupied: number
  arrivals: number
  departures: number
  averageRate: number
  revenue: number
}
