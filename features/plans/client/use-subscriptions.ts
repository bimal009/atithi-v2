import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  createSubscription,
  getCreditUsage,
  getCurrentSubscription,
  getSubscriptions,
} from "../api/subscriptions"

export function useCurrentSubscription() {
  return useQuery({ queryKey: ["subscriptions", "current"], queryFn: getCurrentSubscription })
}

export function useSubscriptions(page: number) {
  return useQuery({
    queryKey: ["subscriptions", "mine", page],
    queryFn: () => getSubscriptions(page),
    placeholderData: keepPreviousData,
  })
}

export function useCreditUsage(page: number) {
  return useQuery({
    queryKey: ["subscriptions", "credits", page],
    queryFn: () => getCreditUsage(page),
    placeholderData: keepPreviousData,
  })
}

export function useCreateSubscription() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createSubscription,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["subscriptions"] }),
  })
}
