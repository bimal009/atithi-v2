import { api } from "@/lib/api/client"

import type { Settings } from "../schema"

export async function getSettings(propertyId: string) {
  const res = await api.settings.property[":propertyId"].$get({ param: { propertyId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function saveSettings(propertyId: string, values: Partial<Settings>) {
  const res = await api.settings.property[":propertyId"].$patch({ param: { propertyId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
