import { parseAsInteger, parseAsString, type inferParserType } from "nuqs"

export const propertyParams = {
  page: parseAsInteger.withDefault(1),
  q: parseAsString.withDefault(""),
  province: parseAsString.withDefault("All"),
  type: parseAsString.withDefault("All"),
  status: parseAsString.withDefault("All"),
}

export type PropertyFilters = inferParserType<typeof propertyParams>
