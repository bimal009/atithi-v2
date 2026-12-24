import { parseAsString } from "nuqs"

export const paymentParams = {
  q: parseAsString.withDefault(""),
  method: parseAsString.withDefault("All"),
  status: parseAsString.withDefault("All"),
}

export const invoiceParams = {
  q: parseAsString.withDefault(""),
  status: parseAsString.withDefault("All"),
}
