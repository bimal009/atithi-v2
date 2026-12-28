import { api } from "@/lib/api/client"

import type { UpdateWebsite, WebsiteTemplate } from "../schema"

export const websiteTemplates: WebsiteTemplate[] = [
  { id: "haven", name: "Haven", description: "Big photo, room search and a calm scroll. Your colours." },
]

export async function getWebsite(propertyId: string) {
  const res = await api.website.property[":propertyId"].$get({ param: { propertyId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function saveWebsite(propertyId: string, values: UpdateWebsite) {
  const res = await api.website.property[":propertyId"].$patch({ param: { propertyId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
