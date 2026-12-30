import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { AddCredits, AssignTrial, ReviewSubscription } from "@/features/plans/schema"

import {
  addCredits,
  addHotel,
  addPlan,
  deleteCredit,
  deleteDataRow,
  getDataRows,
  getDataTables,
  saveDataRow,
  deleteHotel,
  deleteLedgerEntry,
  deleteSubscription,
  deleteUser,
  getCredits,
  getLedger,
  updateCredit,
  updateHotel,
  updateSubscription,
  updateUser,
  assignTrial,
  banUser,
  getOrganizations,
  getStats,
  getSubscriptions,
  getUsers,
  reviewSubscription,
} from "../api/admin"
import type { AddPlan, BanUser, UpdateCredit, UpdateHotel, UpdateSubscription, UpdateUser } from "../schema"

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

export function useAssignTrial() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ organizationId, ...values }: AssignTrial & { organizationId: string }) =>
      assignTrial(organizationId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "organizations"] }),
  })
}

export function useAddCredits() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ organizationId, ...values }: AddCredits & { organizationId: string }) =>
      addCredits(organizationId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  })
}

// Every admin list may show the change, so all of them are loaded again.
function useAdminMutation<Values>(mutationFn: (values: Values) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  })
}

export function useAdminCredits(query: Parameters<typeof getCredits>[0]) {
  return useQuery({
    queryKey: ["admin", "credits", query],
    queryFn: () => getCredits(query),
    placeholderData: keepPreviousData,
  })
}

export function useAdminLedger(query: Parameters<typeof getLedger>[0]) {
  return useQuery({
    queryKey: ["admin", "ledger", query],
    queryFn: () => getLedger(query),
    placeholderData: keepPreviousData,
  })
}

export const useUpdateHotel = () =>
  useAdminMutation(({ organizationId, ...values }: UpdateHotel & { organizationId: string }) =>
    updateHotel(organizationId, values))
export const useAddHotel = () => useAdminMutation(addHotel)
export const useDeleteHotel = () => useAdminMutation(deleteHotel)
export const useAddPlan = () =>
  useAdminMutation(({ organizationId, ...values }: AddPlan & { organizationId: string }) =>
    addPlan(organizationId, values))
export const useUpdateSubscription = () =>
  useAdminMutation(({ subscriptionId, ...values }: UpdateSubscription & { subscriptionId: string }) =>
    updateSubscription(subscriptionId, values))
export const useDeleteSubscription = () => useAdminMutation(deleteSubscription)
export const useUpdateCredit = () =>
  useAdminMutation(({ creditId, ...values }: UpdateCredit & { creditId: string }) => updateCredit(creditId, values))
export const useDeleteCredit = () => useAdminMutation(deleteCredit)
export const useDeleteLedgerEntry = () => useAdminMutation(deleteLedgerEntry)
export const useUpdateUser = () =>
  useAdminMutation(({ userId, ...values }: UpdateUser & { userId: string }) => updateUser(userId, values))
export const useDeleteUser = () => useAdminMutation(deleteUser)

export function useDataTables() {
  return useQuery({ queryKey: ["admin", "data"], queryFn: getDataTables })
}

export function useDataRows(table: string, query: Parameters<typeof getDataRows>[1]) {
  return useQuery({
    queryKey: ["admin", "data", table, query],
    queryFn: () => getDataRows(table, query),
    enabled: table !== "",
  })
}

export const useSaveDataRow = () => useAdminMutation(saveDataRow)
export const useDeleteDataRow = () => useAdminMutation(deleteDataRow)
