import { z } from "zod"

import { PageQuerySchema } from "@/lib/types/schema/responses"

import type { Channel } from "@/lib/constants"
import { CONVERSATION_STATUS, TEMPLATE_CATEGORY, type MessageStatus, type MessageType, type TemplateStatus } from "@/lib/core/types"

export const messageFormSchema = z.object({
  text: z.string().trim().min(1, "Write a reply first").max(1000),
})

export type MessageFormValues = z.infer<typeof messageFormSchema>

// A reply is typed, or made from a template.
export const replySchema = z.union([messageFormSchema, z.object({ templateId: z.string() })])
export type ReplyValues = z.infer<typeof replySchema>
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
  // What a photo shows or a voice message says.
  transcript: string | null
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

// What can be filled in from the chat and its booking, with the sample WhatsApp asks for.
export const templateVariables = {
  guest_name: "Anita Gurung",
  hotel_name: "Himalayan Retreat",
  room_type: "Deluxe Room",
  check_in: "12 Jan 2027",
  check_out: "14 Jan 2027",
  check_in_time: "14:00",
  balance_due: "NPR 5,000",
  map_link: "https://maps.google.com",
} as const
export type TemplateVariable = keyof typeof templateVariables

export const templateStatusLabels = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PAUSED: "Paused",
  DISABLED: "Disabled",
} as const satisfies Record<TemplateStatus, string>

// WhatsApp needs one of its own languages.
export const templateLanguages = ["English", "Hindi"] as const
export const templateLanguageCodes: Record<(typeof templateLanguages)[number], string> = { English: "en", Hindi: "hi" }

export const templateFormSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(80),
  text: z
    .string()
    .trim()
    .min(10, "Write at least a sentence")
    .max(1000)
    .refine(
      (text) => [...text.matchAll(/\{([^{}]*)\}/g)].every(([, name]) => name in templateVariables),
      "Use only the words offered below the message"
    ),
  category: TEMPLATE_CATEGORY,
  language: z.enum(templateLanguages, "Choose a language"),
})

export type TemplateFormValues = z.infer<typeof templateFormSchema>

export const quickReplyFormSchema = z.object({
  shortcut: z
    .string()
    .regex(/^\/[a-z-]{2,20}$/, "Start with / and use small letters, like /parking"),
  text: z.string().min(5, "Write the reply").max(300),
})

export type QuickReplyFormValues = z.infer<typeof quickReplyFormSchema>
export const replyListSchema = PageQuerySchema.extend({
  q: z.string().trim().default(""),
})

