import { z } from "zod"

export const searchResultSchema = z.object({
  id: z.string(),
  group: z.enum(["Reservations", "Properties"]),
  title: z.string(),
  description: z.string(),
  href: z.string(),
})

export type SearchResult = z.infer<typeof searchResultSchema>
