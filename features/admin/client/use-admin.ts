import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { AddCredits, ReviewSubscription } from "@/features/plans/schema"

import {
  addCredits,
  banUser,
  getOrganizations,
  getStats,
  getSubscriptions,
  getUsers,
  reviewSubscription,
} from "../api/admin"
import type { BanUser } from "../schema"

export function useAdminStats() {
  return useQuery({ queryKey: ["admin", "stats"], queryFn: getStats })
}

export function useAdminSubscriptions(query: Parameters<typeof getSubscriptions>[0]) {
  return useQuery({
    queryKey: ["admin", "subscriptions", query],
    queryFn: () => getSubscriptions(query),
    placeholderData: keepPreviousData,
  })
}

export function useReviewSubscription() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ subscriptionId, ...values }: ReviewSubscription & { subscriptionId: string }) =>
      reviewSubscription(subscriptionId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  })
}

export function useAdminOrganizations(query: Parameters<typeof getOrganizations>[0]) {
  return useQuery({
    queryKey: ["admin", "organizations", query],
    queryFn: () => getOrganizations(query),
    placeholderData: keepPreviousData,
  })
}

export function useAdminUsers(query: Parameters<typeof getUsers>[0]) {
  return useQuery({
    queryKey: ["admin", "users", query],
    queryFn: () => getUsers(query),
    placeholderData: keepPreviousData,
  })
}

export function useBanUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, ...values }: BanUser & { userId: string }) => banUser(userId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  })
}

export function useAddCredits() {
  return useMutation({
    mutationFn: ({ organizationId, ...values }: AddCredits & { organizationId: string }) =>
      addCredits(organizationId, values),
  })
}
