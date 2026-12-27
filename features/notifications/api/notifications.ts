import { api } from "@/lib/api/client"

export async function getNotifications(query: NonNullable<Parameters<typeof api.notification.$get>[0]>["query"]) {
  const res = await api.notification.$get({ query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  const counts = Object.fromEntries((body.stats ?? []).map((item) => [item.key, item.value]))
  return { items: body.data, total: body.meta.total, counts }
}

export async function markAllRead() {
  const res = await api.notification.read.$patch()
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
