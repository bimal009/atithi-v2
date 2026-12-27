import type { InferResponseType } from "hono/client"

import { api } from "@/lib/api/client"

export type Report = Extract<
  InferResponseType<(typeof api.report.property)[":propertyId"]["$get"]>,
  { success: true }
>["data"]

export async function getReports(propertyId: string) {
  const res = await api.report.property[":propertyId"].$get({ param: { propertyId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
