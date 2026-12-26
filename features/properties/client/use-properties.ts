import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  createProperty,
  deleteProperty,
  getProperties,
  getProperty,
  updateProperty,
} from "../api/properties"
import type { PropertyFormValues } from "../schema"

export function useProperties() {
  return useQuery({
    queryKey: ["properties", {}],
    queryFn: () => getProperties(),
    select: (data) => data.items,
  })
}

export function usePropertyPage(query: Parameters<typeof getProperties>[0]) {
  return useQuery({
    queryKey: ["properties", query],
    queryFn: () => getProperties(query),
    placeholderData: keepPreviousData,
  })
}

export function useProperty(propertyId: string) {
  return useQuery({
    queryKey: ["property", propertyId],
    queryFn: () => getProperty(propertyId),
  })
}

export function useCreateProperty() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createProperty,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["properties"] }),
  })
}

export function useUpdateProperty(propertyId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: PropertyFormValues) => updateProperty(propertyId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] })
      queryClient.invalidateQueries({ queryKey: ["property", propertyId] })
    },
  })
}

export function useDeleteProperty() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteProperty,
    meta: { quiet: true },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["properties"] }),
  })
}
