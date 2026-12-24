import { parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs"

export const reservationTabs = [
  "All",
  "Arriving today",
  "In house",
  "Pending",
  "Cancelled",
] as const

export const reservationParams = {
  tab: parseAsStringLiteral(reservationTabs).withDefault("All"),
  q: parseAsString.withDefault(""),
  source: parseAsString.withDefault("All"),
  payment: parseAsString.withDefault("All"),
  property: parseAsString.withDefault("All"),
  page: parseAsInteger.withDefault(1),
}

export const calendarParams = {
  from: parseAsString.withDefault("2026-12-21"),
  type: parseAsString.withDefault("All"),
}
