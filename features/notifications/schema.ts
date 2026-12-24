import { z } from "zod"

export const notificationSchema = z.object({
  id: z.string(),
  kind: z.enum(["booking", "message", "payment", "maintenance"]),
  title: z.string(),
  description: z.string(),
  time: z.string(),
  href: z.string(),
  unread: z.boolean(),
})

export type Notification = z.infer<typeof notificationSchema>
