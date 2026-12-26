import { z } from "zod"

export const integrationCategories = ["Messaging", "Email"] as const

type IntegrationApp = {
  id: "messenger" | "instagram" | "whatsapp" | "tiktok" | "email"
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
  { id: "instagram", name: "Instagram", description: "Direct messages and story replies", category: "Messaging", icon: "/brands/instagram.svg", available: false },
  { id: "whatsapp", name: "WhatsApp Business", description: "Chats and approved templates", category: "Messaging", icon: "/brands/whatsapp.svg", available: false },
  { id: "tiktok", name: "TikTok", description: "Direct messages from your TikTok account", category: "Messaging", icon: "/brands/tiktok.svg", available: false },
  { id: "email", name: "Email", description: "Send from your own address", category: "Email", icon: null, available: false },
]

export const apiKeySchema = z.object({
  name: z.string().min(2, "Enter a name"),
  access: z.enum(["Read only", "Reservations", "Full access"]),
})
export type ApiKeyValues = z.infer<typeof apiKeySchema>
export type ApiKey = ApiKeyValues & { id: string; key: string; lastUsed: string }

export const webhookEvents = [
  "reservation.created",
  "reservation.checked_in",
  "reservation.cancelled",
  "payment.received",
] as const
export const webhookSchema = z.object({
  url: z.url({ protocol: /^https$/, error: "Enter an address that starts with https://" }),
  event: z.enum(webhookEvents),
})
export type WebhookValues = z.infer<typeof webhookSchema>
export type Webhook = WebhookValues & {
  id: string
  recent: string
  status: "Active" | "Retrying"
}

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
    })
  ),
})
