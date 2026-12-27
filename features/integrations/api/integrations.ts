import { api } from "@/lib/api/client"

import type { ConnectWhatsapp } from "../schema"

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

export async function connectWhatsapp(propertyId: string, values: ConnectWhatsapp) {
  const res = await api.integrations.whatsapp[":propertyId"].connect.$post({ param: { propertyId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
