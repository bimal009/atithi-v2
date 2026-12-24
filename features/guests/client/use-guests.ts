import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { addGuestNote, createGuest, getGuest, getGuests } from "../api/guests"

export function useGuests() {
  return useQuery({ queryKey: ["guests"], queryFn: getGuests })
}

export function useGuest(guestId: string) {
  return useQuery({
    queryKey: ["guest", guestId],
    queryFn: () => getGuest(guestId),
  })
}

export function useCreateGuest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createGuest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["guests"] }),
  })
}

export function useAddGuestNote(guestId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (text: string) => addGuestNote(guestId, text),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["guest", guestId] }),
  })
}
