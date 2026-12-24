import { delay } from "@/lib/delay"

import type { PropertyFormValues } from "../schema"
import { properties } from "./data"

export type PropertyFilters = {
  q: string
  city: string
  type: string
  status: string
}

export function getProperties(filters?: PropertyFilters) {
  if (!filters) return delay([...properties])

  const q = filters.q.toLowerCase()
  return delay(
    properties.filter(
      (property) =>
        `${property.name} ${property.city}`.toLowerCase().includes(q) &&
        (filters.city === "All" || property.city === filters.city) &&
        (filters.type === "All" || property.type === filters.type) &&
        (filters.status === "All" || property.status === filters.status)
    )
  )
}

export function getProperty(propertyId: string) {
  const property = properties.find((item) => item.id === propertyId)
  return delay(property ? { ...property } : null)
}

export function createProperty(values: PropertyFormValues) {
  const property = {
    ...values,
    description: values.description ?? "",
    id: values.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    status: "Setup" as const,
    city: values.address.split(",").pop()!.trim(),
    image: "/images/heritage.jpg",
    rooms: 0,
    occupied: 0,
    arrivals: 0,
    departures: 0,
    averageRate: 0,
    revenue: 0,
    manager: null,
  }
  properties.push(property)
  return delay(property)
}

export function updateProperty(propertyId: string, values: PropertyFormValues) {
  const property = properties.find((item) => item.id === propertyId)!
  Object.assign(property, { ...values, description: values.description ?? property.description })
  return delay(property)
}
