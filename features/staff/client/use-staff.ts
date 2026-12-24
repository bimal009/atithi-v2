import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getStaff, inviteStaff } from "../api/staff"

export function useStaff() {
  return useQuery({ queryKey: ["staff"], queryFn: getStaff })
}

export function useInviteStaff() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: inviteStaff,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff"] }),
  })
}
