import { parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs"

import { todayDate } from "@/lib/format"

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
  from: parseAsString.withDefault(todayDate()),
  type: parseAsString.withDefault("All"),
}
