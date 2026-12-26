import { parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs"

export const inboxTabs = ["Waiting", "Open", "Closed"] as const

export const inboxParams = {
  tab: parseAsStringLiteral(inboxTabs).withDefault("Waiting"),
  q: parseAsString.withDefault(""),
  chat: parseAsString,
  page: parseAsInteger.withDefault(1),
}
