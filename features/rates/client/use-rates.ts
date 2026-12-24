import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  getAvailability,
  getRatePlan,
  getRatePlans,
  saveRatePlan,
  updateAvailability,
} from "../api/rates"
import type { RatePlanFormValues } from "../schema"

export function useRatePlans() {
  return useQuery({ queryKey: ["rate-plans"], queryFn: getRatePlans })
}

export function useRatePlan(ratePlanId: string) {
  return useQuery({
    queryKey: ["rate-plan", ratePlanId],
    queryFn: () => getRatePlan(ratePlanId),
  })
}

export function useSaveRatePlan(ratePlanId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: RatePlanFormValues) => saveRatePlan(ratePlanId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rate-plans"] })
      queryClient.invalidateQueries({ queryKey: ["rate-plan", ratePlanId] })
    },
  })
}

export function useAvailability() {
  return useQuery({ queryKey: ["availability"], queryFn: getAvailability })
}

export function useUpdateAvailability() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateAvailability,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["availability"] }),
  })
}
