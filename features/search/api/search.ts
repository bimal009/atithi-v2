import { getProperties } from "@/features/properties/api/properties"

import type { SearchResult } from "../schema"

export async function getSearchIndex() {
  const { items: properties } = await getProperties()
  const results: SearchResult[] = [
    ...properties.map((item) => ({
      id: item.id,
      group: "Properties" as const,
      title: item.name,
      description: `${item.type}, ${item.province}`,
      href: `/properties/${item.id}`,
    })),
  ]
  return results
}
