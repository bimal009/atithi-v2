import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  createOrganization,
  endSession,
  getActivity,
  getBilling,
  getOrganization,
  getSessions,
  updateOrganization,
} from "../api/organization"

export function useOrganization() {
  return useQuery({ queryKey: ["organization"], queryFn: getOrganization })
}

export function useCreateOrganization() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createOrganization,
    meta: { quiet: true },
    onSuccess: (data) => queryClient.setQueryData(["organization"], data),
  })
}

export function useSaveOrganization() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateOrganization,
    meta: { quiet: true },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["organization"] }),
  })
}

export function useBilling() {
  return useQuery({ queryKey: ["billing"], queryFn: getBilling })
}

export function useActivity() {
  return useQuery({ queryKey: ["activity"], queryFn: getActivity })
}

export function useSessions() {
  return useQuery({ queryKey: ["sessions"], queryFn: getSessions })
}

export function useEndSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: endSession,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["sessions"] }),
  })
}
