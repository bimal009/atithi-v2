import type { InferResponseType } from "hono/client"

import { api } from "@/lib/api/client"

export type Dashboard = Extract<
  InferResponseType<(typeof api.dashboard.property)[":propertyId"]["$get"]>,
  { success: true }
>["data"]

export async function getDashboard(propertyId: string) {
  const res = await api.dashboard.property[":propertyId"].$get({ param: { propertyId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
