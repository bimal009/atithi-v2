import { api } from "@/lib/api/client"
import type { AddCredits, ReviewSubscription } from "@/features/plans/schema"

import type { BanUser } from "../schema"

export async function getStats() {
  const res = await api.admin.stats.$get()
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getSubscriptions(
  query: NonNullable<Parameters<typeof api.admin.subscription.$get>[0]>["query"],
) {
  const res = await api.admin.subscription.$get({ query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}

export async function reviewSubscription(subscriptionId: string, values: ReviewSubscription) {
  const res = await api.admin.subscription[":subscriptionId"].$patch({ param: { subscriptionId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getOrganizations(query: NonNullable<Parameters<typeof api.admin.organization.$get>[0]>["query"]) {
  const res = await api.admin.organization.$get({ query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}

export async function getUsers(query: NonNullable<Parameters<typeof api.admin.user.$get>[0]>["query"]) {
  const res = await api.admin.user.$get({ query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}

export async function banUser(userId: string, values: BanUser) {
  const res = await api.admin.user[":userId"].$patch({ param: { userId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function addCredits(organizationId: string, values: AddCredits) {
  const res = await api.admin.organization[":organizationId"].credit.$post({ param: { organizationId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
