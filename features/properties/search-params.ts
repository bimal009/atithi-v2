import { parseAsString } from "nuqs"

export const propertyParams = {
  q: parseAsString.withDefault(""),
  city: parseAsString.withDefault("All"),
  type: parseAsString.withDefault("All"),
  status: parseAsString.withDefault("All"),
}
