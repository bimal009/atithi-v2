import { api } from "@/lib/api/client"

import type { CreateSubscription } from "../schema"

export async function getCurrentSubscription() {
  const res = await api.subscription.current.$get()
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getSubscriptions(page: number) {
  const res = await api.subscription.$get({ query: { page: String(page) } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}

export async function createSubscription(values: CreateSubscription) {
  const res = await api.subscription.$post({ json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getCreditUsage(page: number) {
  const res = await api.subscription.credits.$get({ query: { page: String(page) } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}
