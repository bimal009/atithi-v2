import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  createProperty,
  deleteProperty,
  getProperties,
  getProperty,
  updateProperty,
} from "../api/properties"
import type { PropertyFormValues } from "../schema"
import type { PropertyFilters } from "../search-params"

export function useProperties(filters?: PropertyFilters) {
  return useQuery({
    queryKey: ["properties"],
    queryFn: getProperties,
    select: (properties) =>
      filters
        ? properties.filter(
            (property) =>
              property.name.toLowerCase().includes(filters.q.toLowerCase()) &&
              (filters.province === "All" ||
                property.province === filters.province) &&
              (filters.type === "All" || property.type === filters.type) &&
              (filters.status === "All" || property.status === filters.status),
          )
        : properties,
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
