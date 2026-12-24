import type { inferParserType } from "nuqs"

import { CHANNELS, PAGE_SIZE, TODAY, type Channel } from "@/lib/constants"
import { delay } from "@/lib/delay"
import { getProperties } from "@/features/properties/api/properties"
import { roomTypes } from "@/features/room-type/api/data"

import type { Reservation, ReservationFormValues, ReservationStatus } from "../schema"
import type { reservationParams, reservationTabs } from "../search-params"
import { reservations, stayTotal } from "./data"

export type ReservationFilters = inferParserType<typeof reservationParams>
type Tab = (typeof reservationTabs)[number]

// Only Himalayan Retreat has full sample data, so every property shows it for now.
const forProperty = () =>
  reservations.filter((item) => item.propertyId === "himalayan-retreat")

const inTab = (item: Reservation, tab: Tab) => {
  if (tab === "Arriving today")
    return item.checkIn === TODAY && item.status !== "Checked in"
  if (tab === "In house") return item.status === "Checked in"
  if (tab === "Pending" || tab === "Cancelled") return item.status === tab
  return true
}

const paymentOf = (item: Reservation) =>
  item.paid >= item.total ? "Paid" : item.paid > 0 ? "Partial" : "Unpaid"

export async function getReservations(
  propertyId: string | null,
  filters: ReservationFilters
) {
  const properties = await getProperties()
  const all = propertyId ? forProperty() : reservations
  const q = filters.q.toLowerCase()

  const matches = all
    .flatMap((item) => {
      const property = properties.find(
        (property) => property.id === (propertyId ?? item.propertyId)
      )
      return property ? [{ ...item, property }] : []
    })
    .filter(
      (item) =>
        `${item.guest} ${item.id} ${item.phone}`.toLowerCase().includes(q) &&
        (filters.source === "All" ||
          CHANNELS[item.channel].name === filters.source) &&
        (filters.payment === "All" || paymentOf(item) === filters.payment) &&
        (filters.property === "All" || item.property.name === filters.property)
    )

  const inCurrentTab = matches.filter((item) => inTab(item, filters.tab))
  const count = (tab: Tab) => matches.filter((item) => inTab(item, tab)).length

  return {
    items: inCurrentTab.slice(
      (filters.page - 1) * PAGE_SIZE,
      filters.page * PAGE_SIZE
    ),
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

export const getAllReservations = (propertyId: string) =>
  delay(propertyId ? [...forProperty()] : [])

export function getReservation(reservationId: string) {
  const reservation = reservations.find((item) => item.id === reservationId)
  return delay(reservation ? { ...reservation } : null)
}

const SOURCE_CHANNEL: Record<ReservationFormValues["source"], Channel> = {
  Phone: "direct",
  "Walk-in": "direct",
  WhatsApp: "whatsapp",
  Messenger: "messenger",
  Instagram: "instagram",
}

export function createReservation(values: ReservationFormValues) {
  const type = roomTypes.find((item) => item.id === values.roomTypeId)!
  const reservation: Reservation = {
    id: `HA-${24856 + reservations.length}`,
    propertyId: "himalayan-retreat",
    guest: values.guest,
    phone: values.phone,
    country: values.nationality,
    adults: values.adults,
    children: values.children,
    roomType: type.name,
    room: null,
    checkIn: values.checkIn,
    checkOut: values.checkOut,
    channel: SOURCE_CHANNEL[values.source],
    status: "Confirmed",
    total: stayTotal(type.rate, values.checkIn, values.checkOut),
    paid: 0,
  }
  reservations.unshift(reservation)
  return delay(reservation)
}

export function updateReservationStatus(
  reservationId: string,
  status: ReservationStatus
) {
  const reservation = reservations.find((item) => item.id === reservationId)!
  reservation.status = status
  return delay(reservation)
}

export function takePayment(reservationId: string, amount: number) {
  const reservation = reservations.find((item) => item.id === reservationId)!
  reservation.paid += amount
  return delay(reservation)
}
