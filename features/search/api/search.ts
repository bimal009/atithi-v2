import { getProperties } from "@/features/properties/api/properties"
import { reservations } from "@/features/reservations/api/data"

import type { SearchResult } from "../schema"

export async function getSearchIndex() {
  const properties = await getProperties()
  const results: SearchResult[] = [
    ...properties.map((item) => ({
      id: item.id,
      group: "Properties" as const,
      title: item.name,
      description: `${item.type}, ${item.province}`,
      href: `/properties/${item.id}`,
    })),
    ...reservations
      .filter((item) => properties.some((property) => property.id === item.propertyId))
      .map((item) => ({
      id: item.id,
      group: "Reservations" as const,
      title: `${item.guest}, ${item.id}`,
      description: `${item.roomType}, ${item.status}`,
      href: `/properties/${item.propertyId}/reservations/${item.id}`,
    })),
  ]
  return results
}
