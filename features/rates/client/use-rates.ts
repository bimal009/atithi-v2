import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  createRatePlan,
  deleteRatePlan,
  getRatePlans,
  getRoomPrices,
  saveRoomPrices,
  updateRatePlan,
} from "../api/rates"
import type { RatePlanFormValues } from "../schema"

export function useRatePlans(propertyId: string) {
  return useQuery({
    queryKey: ["rate-plans", propertyId, {}],
    queryFn: () => getRatePlans(propertyId),
    select: (data) => data.items,
  })
}

export function useRatePlanPage(propertyId: string, query: Parameters<typeof getRatePlans>[1]) {
  return useQuery({
    queryKey: ["rate-plans", propertyId, query],
    queryFn: () => getRatePlans(propertyId, query),
    placeholderData: keepPreviousData,
  })
}

// Without a plan id it creates one.
export function useSaveRatePlan(propertyId: string, ratePlanId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: RatePlanFormValues) =>
      ratePlanId ? updateRatePlan(ratePlanId, values) : createRatePlan(propertyId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["rate-plans"] }),
  })
}

export function useDeleteRatePlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteRatePlan,
    meta: { quiet: true },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rate-plans"] })
      queryClient.invalidateQueries({ queryKey: ["room-types"] })
    },
  })
}

export function useRoomPrices(propertyId: string, query: Parameters<typeof getRoomPrices>[1]) {
  return useQuery({
    queryKey: ["room-prices", propertyId, query],
    queryFn: () => getRoomPrices(propertyId, query),
    // An empty roomTypeId means no room is chosen yet.
    enabled: query.from !== "" && query.to !== "" && query.roomTypeId !== "",
    placeholderData: keepPreviousData,
  })
}

export function useSaveRoomPrices() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveRoomPrices,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["room-prices"] }),
  })
}
