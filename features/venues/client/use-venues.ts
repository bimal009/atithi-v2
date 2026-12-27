import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  createBooking,
  createVenue,
  deleteVenue,
  getBookings,
  getVenues,
  updateVenue,
} from "../api/venues"
import type { BookingFormValues, VenueFormValues } from "../schema"

export function useVenues(propertyId: string) {
  return useQuery({
    queryKey: ["venues", propertyId, {}],
    queryFn: () => getVenues(propertyId),
    select: (data) => data.items,
  })
}

export function useVenuePage(propertyId: string, query: Parameters<typeof getVenues>[1]) {
  return useQuery({
    queryKey: ["venues", propertyId, query],
    queryFn: () => getVenues(propertyId, query),
    placeholderData: keepPreviousData,
  })
}

export function useVenueBookings(propertyId: string, query: Parameters<typeof getBookings>[1]) {
  return useQuery({
    queryKey: ["venue-bookings", propertyId, query],
    queryFn: () => getBookings(propertyId, query),
    placeholderData: keepPreviousData,
  })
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

export function useCreateBooking(propertyId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: BookingFormValues) => createBooking(propertyId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["venue-bookings"] }),
  })
}
