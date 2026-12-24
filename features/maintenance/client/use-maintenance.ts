import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { createIssue, getIssues, resolveIssue } from "../api/maintenance"

export function useIssues() {
  return useQuery({ queryKey: ["issues"], queryFn: getIssues })
}

export function useCreateIssue() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createIssue,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["issues"] }),
  })
}

export function useResolveIssue() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: resolveIssue,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["issues"] }),
  })
}
