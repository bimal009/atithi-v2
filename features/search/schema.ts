import { z } from "zod"

export const searchResultSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  href: z.string(),
})

export type SearchResult = z.infer<typeof searchResultSchema>
