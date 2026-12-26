import { parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs"

import { todayDate } from "@/lib/format"

import { reservationTabs } from "./schema"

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
