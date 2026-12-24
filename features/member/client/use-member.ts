import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getTeam, inviteMember } from "../api/member"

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
