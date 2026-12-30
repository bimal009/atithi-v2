import { api } from "@/lib/api/client"
import type { AddCredits, AssignTrial, ReviewSubscription } from "@/features/plans/schema"

import type { AddHotel, AddPlan, BanUser, UpdateCredit, UpdateHotel, UpdateSubscription, UpdateUser } from "../schema"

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

export async function assignTrial(organizationId: string, values: AssignTrial) {
  const res = await api.admin.organization[":organizationId"].trial.$post({ param: { organizationId }, json: values })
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

export async function addHotel(values: AddHotel) {
  const res = await api.admin.organization.$post({ json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function updateHotel(organizationId: string, values: UpdateHotel) {
  const res = await api.admin.organization[":organizationId"].$patch({ param: { organizationId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function deleteHotel(organizationId: string) {
  const res = await api.admin.organization[":organizationId"].$delete({ param: { organizationId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function addPlan(organizationId: string, values: AddPlan) {
  const res = await api.admin.organization[":organizationId"].subscription.$post({ param: { organizationId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function updateSubscription(subscriptionId: string, values: UpdateSubscription) {
  const res = await api.admin.subscription[":subscriptionId"].$put({ param: { subscriptionId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function deleteSubscription(subscriptionId: string) {
  const res = await api.admin.subscription[":subscriptionId"].$delete({ param: { subscriptionId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getCredits(query: NonNullable<Parameters<typeof api.admin.credit.$get>[0]>["query"]) {
  const res = await api.admin.credit.$get({ query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}

export async function updateCredit(creditId: string, values: UpdateCredit) {
  const res = await api.admin.credit[":creditId"].$patch({ param: { creditId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function deleteCredit(creditId: string) {
  const res = await api.admin.credit[":creditId"].$delete({ param: { creditId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getLedger(query: NonNullable<Parameters<typeof api.admin.ledger.$get>[0]>["query"]) {
  const res = await api.admin.ledger.$get({ query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}

export async function deleteLedgerEntry(usageId: string) {
  const res = await api.admin.ledger[":usageId"].$delete({ param: { usageId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function updateUser(userId: string, values: UpdateUser) {
  const res = await api.admin.user[":userId"].details.$patch({ param: { userId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function deleteUser(userId: string) {
  const res = await api.admin.user[":userId"].$delete({ param: { userId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getDataTables() {
  const res = await api.admin.data.$get()
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getDataRows(table: string, query: { page: string; q: string }) {
  const res = await api.admin.data[":table"].$get({ param: { table }, query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}

export async function saveDataRow({ table, key, values }: { table: string; key?: Record<string, string>; values: Record<string, string> }) {
  const request = { param: { table }, json: { key, values } }
  // A row without a key is a new one.
  const res = key ? await api.admin.data[":table"].$patch(request) : await api.admin.data[":table"].$post(request)
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
}

export async function deleteDataRow({ table, key }: { table: string; key: Record<string, string> }) {
  const res = await api.admin.data[":table"].$delete({ param: { table }, json: { key } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
}
