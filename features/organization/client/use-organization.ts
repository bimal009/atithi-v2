import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  changePassword,
  endSession,
  getActivity,
  getBilling,
  getOrganization,
  getSessions,
  getTeam,
  inviteMember,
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

export function useTeam() {
  return useQuery({ queryKey: ["team"], queryFn: getTeam })
}

export function useInviteMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: inviteMember,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["team"] }),
  })
}

export function useBilling() {
  return useQuery({ queryKey: ["billing"], queryFn: getBilling })
}

export function useActivity() {
  return useQuery({ queryKey: ["activity"], queryFn: getActivity })
}

export function useChangePassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: changePassword,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["sessions"] }),
  })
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
