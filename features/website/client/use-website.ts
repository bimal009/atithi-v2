import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getWebsite, saveWebsite } from "../api/website"
import type { UpdateWebsite } from "../schema"

export function useWebsite(propertyId: string) {
  return useQuery({ queryKey: ["website", propertyId], queryFn: () => getWebsite(propertyId) })
}

export function useSaveWebsite(propertyId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: UpdateWebsite) => saveWebsite(propertyId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["property", propertyId] })
      return queryClient.invalidateQueries({ queryKey: ["website", propertyId] })
    },
  })
}
