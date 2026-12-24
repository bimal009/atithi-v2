import { delay } from "@/lib/delay"
import { properties } from "@/features/properties/api/data"
import { reservations } from "@/features/reservations/api/data"

import type { SearchResult } from "../schema"

export function getSearchIndex() {
  const results: SearchResult[] = [
    ...properties.map((item) => ({
      id: item.id,
      group: "Properties" as const,
      title: item.name,
      description: `${item.type}, ${item.city}`,
      href: `/properties/${item.id}`,
    })),
    ...reservations.map((item) => ({
      id: item.id,
      group: "Reservations" as const,
      title: `${item.guest}, ${item.id}`,
      description: `${item.roomType}, ${item.status}`,
      href: `/properties/${item.propertyId}/reservations/${item.id}`,
    })),
  ]
  return delay(results)
}
