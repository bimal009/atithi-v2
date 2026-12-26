import { z } from "zod"

import type { Channel } from "@/lib/constants"
import { CONVERSATION_STATUS, type MessageStatus, type MessageType } from "@/lib/core/types"

export const messageFormSchema = z.object({
  text: z.string().trim().min(1, "Write a reply first").max(1000),
})

export type MessageFormValues = z.infer<typeof messageFormSchema>

export const replySchema = messageFormSchema
export const conversationStateSchema = z.object({ status: CONVERSATION_STATUS.exclude(["waiting"]) })

export const newConversationSchema = z.object({
  name: z.string().trim().min(2, "Enter the guest's name").max(80),
})

export type NewConversationValues = z.infer<typeof newConversationSchema>

export type Message = {
  id: string
  from: "guest" | "team"
  author?: string
  status: MessageStatus
  type: MessageType
  text: string
  time: string
}

export type Conversation = {
  id: string
  guest: string
  channel: Channel
  tag: string
  time: string
  waiting: string | null
  property: string
  propertyId: string
  state: "Waiting" | "Open" | "Closed"
  preview: string
  unread: boolean
}

// Shown for a message that is not plain words.
export const messageLabels: Record<MessageType, string> = {
  text: "Message",
  image: "Photo",
  voice: "Voice message",
  video: "Video",
  file: "File",
  link: "Link",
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
