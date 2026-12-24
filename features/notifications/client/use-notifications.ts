import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getNotifications, markAllRead } from "../api/notifications"

export function useNotifications() {
  return useQuery({ queryKey: ["notifications"], queryFn: getNotifications })
}

export function useMarkAllRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markAllRead,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  })
}
