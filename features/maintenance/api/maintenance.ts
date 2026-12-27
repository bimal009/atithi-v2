import { api } from "@/lib/api/client"

import type { IssueFormValues, UpdateIssue } from "../schema"

export async function getIssues(propertyId: string, query: NonNullable<Parameters<(typeof api.maintenance.property)[":propertyId"]["$get"]>[0]>["query"]) {
  const res = await api.maintenance.property[":propertyId"].$get({ param: { propertyId }, query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  const counts = Object.fromEntries((body.stats ?? []).map((item) => [item.key, item.value]))
  return { items: body.data, total: body.meta.total, counts }
}

export async function createIssue(propertyId: string, values: IssueFormValues) {
  const res = await api.maintenance.property[":propertyId"].$post({ param: { propertyId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function updateIssue(issueId: string, values: UpdateIssue) {
  const res = await api.maintenance[":issueId"].$patch({ param: { issueId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
