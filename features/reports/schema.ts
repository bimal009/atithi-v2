import { z } from "zod"

export const monthSchema = z.object({
  label: z.string(),
  revenue: z.number(),
  occupancy: z.number(),
  rate: z.number(),
})

export type MonthReport = z.infer<typeof monthSchema>
