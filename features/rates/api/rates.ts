import type { InferResponseType } from "hono/client"

import { api } from "@/lib/api/client"
import { delay } from "@/lib/delay"

import type { PriceFormValues, RatePlanFormValues } from "../schema"
import { availability } from "./data"

export type RatePlan = Extract<
  InferResponseType<(typeof api)["rate-plan"][":propertyId"]["$get"]>,
  { success: true }
>["data"][number]

export async function getRatePlans(propertyId: string, query: NonNullable<Parameters<(typeof api["rate-plan"])[":propertyId"]["$get"]>[0]>["query"] = {}) {
  const res = await api["rate-plan"][":propertyId"].$get({ param: { propertyId }, query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return { items: body.data, total: body.meta.total }
}

export async function createRatePlan(propertyId: string, values: RatePlanFormValues) {
  const res = await api["rate-plan"][":propertyId"].$post({ param: { propertyId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function updateRatePlan(ratePlanId: string, values: RatePlanFormValues) {
  const res = await api["rate-plan"][":ratePlanId"].$patch({ param: { ratePlanId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function deleteRatePlan(ratePlanId: string) {
  const res = await api["rate-plan"][":ratePlanId"].$delete({ param: { ratePlanId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getRoomPrices(propertyId: string, from: string, to: string) {
  const res = await api.price[":propertyId"].$get({ param: { propertyId }, query: { from, to } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function saveRoomPrices(values: PriceFormValues) {
  const res = await api.price.$put({ json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export const getAvailability = () => delay({ ...availability })
