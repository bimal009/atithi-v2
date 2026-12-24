import { parseAsString, type inferParserType } from "nuqs"

export const propertyParams = {
  q: parseAsString.withDefault(""),
  province: parseAsString.withDefault("All"),
  type: parseAsString.withDefault("All"),
  status: parseAsString.withDefault("All"),
}

export type PropertyFilters = inferParserType<typeof propertyParams>
