import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { addGuestNote, createGuest, getGuest, getGuests, setGuestVip } from "../api/guests"
import type { GuestFormValues, NoteFormValues } from "../schema"

export function useGuests(propertyId: string, query: Parameters<typeof getGuests>[1]) {
  return useQuery({
    queryKey: ["guests", propertyId, query],
    queryFn: () => getGuests(propertyId, query),
    placeholderData: keepPreviousData,
  })
}

export function useGuest(guestId: string) {
  return useQuery({ queryKey: ["guest", guestId], queryFn: () => getGuest(guestId) })
}

export function useCreateGuest(propertyId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: GuestFormValues) => createGuest(propertyId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["guests"] }),
  })
}

export function useSetGuestVip(guestId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (vip: boolean) => setGuestVip(guestId, vip),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guests"] })
      queryClient.invalidateQueries({ queryKey: ["guest", guestId] })
    },
  })
}

export function useAddGuestNote(guestId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: NoteFormValues) => addGuestNote(guestId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["guest", guestId] }),
  })
}
