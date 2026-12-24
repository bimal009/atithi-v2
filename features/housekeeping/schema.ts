import { z } from "zod"

import { cleaningStatuses } from "@/features/rooms/schema"

export const cleaningTaskSchema = z.object({
  room: z.number(),
  roomType: z.string(),
  status: z.enum(cleaningStatuses),
  note: z.string(),
  guest: z.string().optional(),
  cleaner: z.string().nullable(),
  urgent: z.boolean(),
})

export type CleaningTask = z.infer<typeof cleaningTaskSchema>
export type CleaningStatus = CleaningTask["status"]
