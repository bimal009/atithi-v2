import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { createBooking, getBookings, getVenues, saveVenue } from "../api/venues"
import type { VenueFormValues } from "../schema"

export function useVenues() {
  return useQuery({ queryKey: ["venues"], queryFn: getVenues })
}

export function useVenueBookings() {
  return useQuery({ queryKey: ["venue-bookings"], queryFn: getBookings })
}

export function useSaveVenue(venueId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: VenueFormValues) => saveVenue(venueId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["venues"] }),
  })
}

export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createBooking,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["venue-bookings"] }),
  })
}
