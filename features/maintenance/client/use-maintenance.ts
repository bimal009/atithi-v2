import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { createIssue, getIssues, updateIssue } from "../api/maintenance"
import type { IssueFormValues } from "../schema"

export function useIssues(propertyId: string, query: Parameters<typeof getIssues>[1]) {
  return useQuery({
    queryKey: ["issues", propertyId, query],
    queryFn: () => getIssues(propertyId, query),
    placeholderData: keepPreviousData,
  })
}

export function useCreateIssue(propertyId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: IssueFormValues) => createIssue(propertyId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["issues"] }),
  })
}

export function useResolveIssue() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (issueId: string) => updateIssue(issueId, { status: "Resolved" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["issues"] }),
  })
}
