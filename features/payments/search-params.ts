import { parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs"

import { paymentMethods } from "@/features/reservations/schema"

export const paymentParams = {
  q: parseAsString.withDefault(""),
  method: parseAsStringLiteral(["All", ...paymentMethods]).withDefault("All"),
  page: parseAsInteger.withDefault(1),
}

export const invoiceParams = {
  q: parseAsString.withDefault(""),
  status: parseAsString.withDefault("All"),
  page: parseAsInteger.withDefault(1),
}
