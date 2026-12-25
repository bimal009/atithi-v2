import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  createBooking,
  createVenue,
  deleteVenue,
  getBookings,
  getVenues,
  updateVenue,
} from "../api/venues"
import type { VenueFormValues } from "../schema"

export function useVenues(propertyId: string) {
  return useQuery({ queryKey: ["venues", propertyId], queryFn: () => getVenues(propertyId) })
}

export function useVenueBookings() {
  return useQuery({ queryKey: ["venue-bookings"], queryFn: getBookings })
}

export function useSaveVenue(propertyId: string, venueId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: VenueFormValues) =>
      venueId ? updateVenue(venueId, values) : createVenue(propertyId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["venues"] }),
  })
}

export function useDeleteVenue() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteVenue,
    meta: { quiet: true },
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
