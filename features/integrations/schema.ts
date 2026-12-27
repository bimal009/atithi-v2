import { z } from "zod"

import type { IntegrationProvider } from "@/lib/core/types"

export const integrationCategories = ["Messaging", "Email"] as const

type IntegrationApp = {
  id: IntegrationProvider | "tiktok"
  name: string
  description: string
  category: (typeof integrationCategories)[number]
  icon: string | null
  // False until it can really be connected.
  available: boolean
}

// The apps on offer. Whether one is connected comes from the database.
export const integrationApps: IntegrationApp[] = [
  { id: "messenger", name: "Messenger", description: "Messages from your Facebook Page", category: "Messaging", icon: "/brands/messenger.svg", available: true },
  { id: "instagram", name: "Instagram", description: "Direct messages and story replies", category: "Messaging", icon: "/brands/instagram.svg", available: true },
  { id: "whatsapp", name: "WhatsApp Business", description: "Chats with your business number", category: "Messaging", icon: "/brands/whatsapp.svg", available: true },
  { id: "tiktok", name: "TikTok", description: "Direct messages from your TikTok account", category: "Messaging", icon: "/brands/tiktok.svg", available: false },
  { id: "gmail", name: "Gmail", description: "Read and answer guest emails in the Inbox", category: "Email", icon: null, available: true },
]

// Meta sends the code in the browser. The PIN protects the number on WhatsApp.
export const connectWhatsappSchema = z.object({
  code: z.string().min(1),
  pin: z.string().regex(/^\d{6}$/, "Enter 6 digits"),
})
export type ConnectWhatsapp = z.infer<typeof connectWhatsappSchema>
export const whatsappPinSchema = connectWhatsappSchema.pick({ pin: true })
export type WhatsappPin = z.infer<typeof whatsappPinSchema>

const whatsappMediaSchema = z.object({ id: z.string(), caption: z.string().optional() })

// Only the parts of a Meta webhook call that are read.
export const metaWebhookSchema = z.object({
  object: z.string(),
  entry: z.array(
    z.object({
      id: z.string(),
      messaging: z
        .array(
          z.object({
            sender: z.object({ id: z.string() }),
            message: z
              .object({
                mid: z.string(),
                text: z.string().optional(),
                is_echo: z.boolean().optional(),
                reply_to: z.object({ mid: z.string().optional() }).optional(),
                attachments: z
                  .array(
                    z.object({
                      type: z.string(),
                      url: z.string().nullish(),
                      payload: z.object({ url: z.string().nullish() }).nullish(),
                    })
                  )
                  .optional(),
              })
              .optional(),
          })
        )
        .optional(),
      // WhatsApp puts everything here instead.
      changes: z
        .array(
          z.object({
            field: z.string(),
            value: z.object({
              metadata: z.object({ phone_number_id: z.string() }).optional(),
              contacts: z
                .array(z.object({ wa_id: z.string().optional(), profile: z.object({ name: z.string() }).optional() }))
                .optional(),
              messages: z
                .array(
                  z.object({
                    id: z.string(),
                    from: z.string(),
                    type: z.string(),
                    context: z.object({ id: z.string().optional() }).optional(),
                    text: z.object({ body: z.string() }).optional(),
                    image: whatsappMediaSchema.optional(),
                    audio: whatsappMediaSchema.optional(),
                    video: whatsappMediaSchema.optional(),
                    document: whatsappMediaSchema.optional(),
                  })
                )
                .optional(),
              // Sent when Meta has reviewed a message template.
              event: z.string().optional(),
              message_template_id: z.union([z.string(), z.number()]).transform(String).optional(),
              reason: z.string().nullish(),
              statuses: z.array(z.object({ id: z.string(), status: z.string() })).optional(),
            }),
          })
        )
        .optional(),
    })
  ),
})

// Google Pub/Sub wraps the notice in base64.
export const gmailWebhookSchema = z.object({ message: z.object({ data: z.string() }) })
export const gmailNoticeSchema = z.object({
  emailAddress: z.string(),
  historyId: z.union([z.string(), z.number()]).transform(String),
})
