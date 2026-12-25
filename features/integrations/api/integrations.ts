import { delay } from "@/lib/delay"

import type {
  ApiKey,
  ApiKeyValues,
  Integration,
  Webhook,
  WebhookValues,
} from "../schema"

const messaging = { sendTo: "Front desk", greeting: true, awayReply: true } as const

// Everything here is simulated. No account is linked and no money moves.
const integrations: Integration[] = [
  { id: "messenger", kind: "messaging", name: "Messenger", description: "Replies from your Facebook Page", category: "Messaging", icon: "/brands/messenger.svg", status: "Connected", simulated: true, settings: messaging },
  { id: "instagram", kind: "messaging", name: "Instagram", description: "Direct messages and story replies", category: "Messaging", icon: "/brands/instagram.svg", status: "Not connected", simulated: true, settings: messaging },
  { id: "whatsapp", kind: "messaging", name: "WhatsApp Business", description: "Chats and approved templates", category: "Messaging", icon: "/brands/whatsapp.svg", status: "Connected", simulated: true, settings: messaging },
  { id: "tiktok", kind: "coming-soon", name: "TikTok", description: "Direct messages from your TikTok account", category: "Messaging", icon: "/brands/tiktok.svg", status: "Coming soon", simulated: false },
  { id: "email", kind: "email", name: "Email", description: "Send from your own address", category: "Email", icon: null, status: "Verified", simulated: false, settings: { fromName: "Himalayan Retreat", fromAddress: "stay@himalayanretreat.com.np", language: "English" } },
]

export const getIntegrations = () => delay([...integrations])

export const getIntegration = (integrationId: string) =>
  delay(integrations.find((item) => item.id === integrationId) ?? null)

export function saveIntegration(integrationId: string, settings: object) {
  const integration = integrations.find((item) => item.id === integrationId)!
  Object.assign(integration, { settings })
  return delay(integration)
}

let apiKeys: ApiKey[] = [
  { id: "1", name: "Accounting export", key: "ha_test_...c41d", access: "Read only", lastUsed: "Today, 06:00" },
  { id: "2", name: "Lobby screen", key: "ha_test_...7be2", access: "Read only", lastUsed: "2 min ago" },
  { id: "3", name: "Pokhara Tours partner", key: "ha_test_...09fa", access: "Reservations", lastUsed: "Never" },
]

export const getApiKeys = () => delay(apiKeys)

export function createApiKey(values: ApiKeyValues) {
  const id = `${apiKeys.length + 1}-${values.name}`
  apiKeys = [...apiKeys, { ...values, id, key: "ha_test_...sample", lastUsed: "Never" }]
  return delay(apiKeys)
}

export function deleteApiKey(id: string) {
  apiKeys = apiKeys.filter((item) => item.id !== id)
  return delay(apiKeys)
}

let webhooks: Webhook[] = [
  { id: "1", url: "https://accounts.pandeyhospitality.com.np/hooks/ha", event: "payment.received", recent: "148 sent, 0 failed", status: "Active" },
  { id: "2", url: "https://screen.himalayanretreat.com.np/arrivals", event: "reservation.checked_in", recent: "9 sent, 3 failed", status: "Retrying" },
]

export const getWebhooks = () => delay(webhooks)

export function createWebhook(values: WebhookValues) {
  webhooks = [
    ...webhooks,
    { ...values, id: `${webhooks.length + 1}`, recent: "Nothing sent yet", status: "Active" },
  ]
  return delay(webhooks)
}
