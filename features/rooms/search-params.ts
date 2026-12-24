import { parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs"

export const roomParams = {
  view: parseAsStringLiteral(["list", "floor"]).withDefault("list"),
  q: parseAsString.withDefault(""),
  type: parseAsString.withDefault("All"),
  floor: parseAsString.withDefault("All"),
  status: parseAsString.withDefault("All"),
  page: parseAsInteger.withDefault(1),
}
