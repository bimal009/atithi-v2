import { z } from "zod"

import { PageQuerySchema } from "@/lib/types/schema/responses"

export const adminListSchema = PageQuerySchema.extend({ q: z.string().trim().default("") })

export const banUserSchema = z.object({ banned: z.boolean() })
export type BanUser = z.infer<typeof banUserSchema>
