import { z } from "zod"

import { roomSchema } from "@/features/room/schema"

export const cleaningTaskSchema = roomSchema
  .pick({ id: true, number: true, cleaningStatus: true, note: true })
  .extend({
    roomType: z.string(),
    floor: z.string(),
    guest: z.string().optional(),
    urgent: z.boolean(),
  })

export type CleaningTask = z.infer<typeof cleaningTaskSchema>
