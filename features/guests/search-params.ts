import { parseAsInteger, parseAsString } from "nuqs"

export const guestParams = {
  q: parseAsString.withDefault(""),
  group: parseAsString.withDefault("All"),
  page: parseAsInteger.withDefault(1),
}
