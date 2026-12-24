import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  createProperty,
  getProperties,
  getProperty,
  updateProperty,
  type PropertyFilters,
} from "../api/properties"
import type { PropertyFormValues } from "../schema"

export function useProperties(filters?: PropertyFilters) {
  return useQuery({
    queryKey: ["properties", filters],
    queryFn: () => getProperties(filters),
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
