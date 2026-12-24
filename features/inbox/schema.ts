import { z } from "zod"

import type { Channel } from "@/lib/constants"

export const messageFormSchema = z.object({
  text: z.string().trim().min(1, "Write a reply first").max(1000),
})

export type MessageFormValues = z.infer<typeof messageFormSchema>

export type Message = {
  id: number
  from: "guest" | "team" | "note"
  author?: string
  text: string
  time: string
}

export type Conversation = {
  id: string
  guest: string
  channel: Channel
  phone: string
  tag: string
  time: string
  waiting: string | null
  property: string
  state: "Waiting" | "Open" | "Closed"
  reservationId?: string
  messages: Message[]
}

export const templateFormSchema = z.object({
  name: z.string().min(2, "Enter a name"),
  text: z.string().min(10, "Write at least a sentence").max(1000),
})

export type TemplateFormValues = z.infer<typeof templateFormSchema>
export type MessageTemplate = TemplateFormValues & {
  id: string
  channels: string
  used: number
  updated: string
}

export const quickReplyFormSchema = z.object({
  shortcut: z
    .string()
    .regex(/^\/[a-z-]{2,20}$/, "Start with / and use small letters, like /parking"),
  text: z.string().min(5, "Write the reply").max(300),
})

export type QuickReplyFormValues = z.infer<typeof quickReplyFormSchema>
export type QuickReply = QuickReplyFormValues & { used: number }
