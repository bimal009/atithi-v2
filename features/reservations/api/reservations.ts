import type { InferResponseType } from "hono/client"
import type { inferParserType } from "nuqs"

import { api } from "@/lib/api/client"
import { CHANNELS, PAGE_SIZE } from "@/lib/constants"
import { todayDate } from "@/lib/format"

import {
  SOURCE_CHANNEL,
  type PaymentValues,
  type ReservationFormValues,
  type ReservationStatus,
} from "../schema"
import type { reservationParams, reservationTabs } from "../search-params"

export type ReservationRow = Extract<
  InferResponseType<typeof api.reservation.$get>,
  { success: true }
>["data"][number]

export type ReservationDetail = Extract<
  InferResponseType<(typeof api.reservation)[":reservationId"]["$get"]>,
  { success: true }
>["data"]

export type ReservationFilters = inferParserType<typeof reservationParams>
type Tab = (typeof reservationTabs)[number]

const inTab = (item: ReservationRow, tab: Tab) => {
  if (tab === "Arriving today") return item.checkIn === todayDate() && item.status === "Confirmed"
  if (tab === "In house") return item.status === "Checked in"
  if (tab === "Pending" || tab === "Cancelled") return item.status === tab
  return true
}

const paymentOf = (item: ReservationRow) =>
  item.paid >= item.total ? "Paid" : item.paid > 0 ? "Partial" : "Unpaid"

// Without a property it returns the bookings of every property.
export async function getAllReservations(propertyId: string | null) {
  const res = propertyId
    ? await api.reservation.property[":propertyId"].$get({ param: { propertyId } })
    : await api.reservation.$get()
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getReservations(propertyId: string | null, filters: ReservationFilters) {
  const q = filters.q.toLowerCase()
  const matches = (await getAllReservations(propertyId)).filter(
    (item) =>
      `${item.guest.name} ${item.id} ${item.guest.phone}`.toLowerCase().includes(q) &&
      (filters.source === "All" || CHANNELS[SOURCE_CHANNEL[item.source]].name === filters.source) &&
      (filters.payment === "All" || paymentOf(item) === filters.payment) &&
      (filters.property === "All" || item.property.name === filters.property)
  )

  const inCurrentTab = matches.filter((item) => inTab(item, filters.tab))
  const count = (tab: Tab) => matches.filter((item) => inTab(item, tab)).length

  return {
    items: inCurrentTab.slice((filters.page - 1) * PAGE_SIZE, filters.page * PAGE_SIZE),
    total: inCurrentTab.length,
    counts: {
      All: matches.length,
      "Arriving today": count("Arriving today"),
      "In house": count("In house"),
      Pending: count("Pending"),
      Cancelled: count("Cancelled"),
    },
  }
}

export async function getReservation(reservationId: string) {
  const res = await api.reservation[":reservationId"].$get({ param: { reservationId } })
  if (res.status === 404) return null
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getFreeRooms(propertyId: string, checkIn: string, checkOut: string) {
  const res = await api.reservation["free-rooms"][":propertyId"].$get({
    param: { propertyId },
    query: { checkIn, checkOut },
  })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function createReservation(propertyId: string, values: ReservationFormValues) {
  const res = await api.reservation[":propertyId"].$post({ param: { propertyId }, json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function updateReservationStatus(reservationId: string, status: ReservationStatus) {
  const res = await api.reservation[":reservationId"].status.$patch({
    param: { reservationId },
    json: { status },
  })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function takePayment(reservationId: string, values: PaymentValues) {
  const res = await api.reservation[":reservationId"].payment.$post({
    param: { reservationId },
    json: values,
  })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
