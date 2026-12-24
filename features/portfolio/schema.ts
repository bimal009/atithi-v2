import { z } from "zod"

export const alertSchema = z.object({
  id: z.string(),
  tone: z.enum(["danger", "warning", "normal"]),
  title: z.string(),
  description: z.string(),
  href: z.string(),
  action: z.string(),
})

export type PortfolioAlert = z.infer<typeof alertSchema>
