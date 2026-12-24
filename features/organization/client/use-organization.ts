import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  endSession,
  getActivity,
  getBilling,
  getOrganization,
  getSessions,
  saveOrganization,
} from "../api/organization"

export function useOrganization() {
  return useQuery({ queryKey: ["organization"], queryFn: getOrganization })
}

export function useSaveOrganization() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveOrganization,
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
