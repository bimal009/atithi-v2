import { api } from "@/lib/api/client"
import { delay } from "@/lib/delay"

import type {
  ApiKey,
  ApiKeyValues,
  Webhook,
  WebhookValues,
} from "../schema"

export async function getConnections(propertyId: string) {
  const res = await api.integrations[":propertyId"].$get({ param: { propertyId }, query: { limit: "10" } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function disconnectIntegration(integrationId: string) {
  const res = await api.integrations[":integrationId"].$delete({ param: { integrationId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function subscribeFacebookPage(integrationId: string) {
  const res = await api.integrations.facebook[":integrationId"].subscribe.$post({
    param: { integrationId },
  })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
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
