import { z } from "zod"

export const messagingSchema = z.object({
  sendTo: z.enum(["Front desk", "Sarita Poudel", "Anyone"]),
  greeting: z.boolean(),
  awayReply: z.boolean(),
})

export const emailSchema = z.object({
  fromName: z.string().min(2, "Enter a name"),
  fromAddress: z.email("Enter a valid email"),
  language: z.enum(["English", "Nepali"]),
})

export type MessagingValues = z.infer<typeof messagingSchema>
export type EmailValues = z.infer<typeof emailSchema>

export const integrationCategories = [
  "Messaging",
  "Email",
] as const

type Base = {
  id: string
  name: string
  description: string
  category: (typeof integrationCategories)[number]
  icon: string | null
  status: "Connected" | "Not connected" | "Verified" | "Active" | "Coming soon"
  simulated: boolean
}

export type Integration =
  | (Base & { kind: "messaging"; settings: MessagingValues })
  | (Base & { kind: "email"; settings: EmailValues })
  | (Base & { kind: "coming-soon" })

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
