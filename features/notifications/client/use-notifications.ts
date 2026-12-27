import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getNotifications, markAllRead } from "../api/notifications"

export function useNotifications(query: Parameters<typeof getNotifications>[0]) {
  return useQuery({
    queryKey: ["notifications", query],
    queryFn: () => getNotifications(query),
    placeholderData: keepPreviousData,
    // Teammates add bookings and payments, so the bell checks again now and then.
    refetchInterval: 30_000,
    // The bell sits in the header, so a failed request must not take down the page.
    throwOnError: false,
  })
}

export function useMarkAllRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markAllRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  })
}
