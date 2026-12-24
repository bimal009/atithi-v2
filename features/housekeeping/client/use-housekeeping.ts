import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getHousekeeping, updateCleaningStatus } from "../api/housekeeping"
import type { CleaningStatus } from "../schema"

export function useHousekeeping() {
  return useQuery({ queryKey: ["housekeeping"], queryFn: getHousekeeping })
}

export function useUpdateCleaningStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: { room: number; status: CleaningStatus }) =>
      updateCleaningStatus(values.room, values.status),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["housekeeping"] }),
  })
}
