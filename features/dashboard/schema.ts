import { z } from "zod"

export const nightSchema = z.object({
  date: z.iso.date(),
  sold: z.number(),
  free: z.number(),
  rate: z.number(),
})

export type Night = z.infer<typeof nightSchema>
