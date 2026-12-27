import type { InferResponseType } from "hono/client"

import { api } from "@/lib/api/client"

export type Portfolio = Extract<
  InferResponseType<typeof api.portfolio.$get>,
  { success: true }
>["data"]

export async function getPortfolio() {
  const res = await api.portfolio.$get()
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
