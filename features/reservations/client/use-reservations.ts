import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  createReservation,
  getAllReservations,
  getReservation,
  getReservations,
  takePayment,
  updateReservationStatus,
  type ReservationFilters,
} from "../api/reservations"
import type { ReservationStatus } from "../schema"

export function useReservations(
  propertyId: string | null,
  filters: ReservationFilters
) {
  return useQuery({
    queryKey: ["reservations", propertyId, filters],
    queryFn: () => getReservations(propertyId, filters),
    placeholderData: keepPreviousData,
  })
}

export function useAllReservations(propertyId: string) {
  return useQuery({
    queryKey: ["reservations", propertyId, "all"],
    queryFn: () => getAllReservations(propertyId),
  })
}

export function useReservation(reservationId: string) {
  return useQuery({
    queryKey: ["reservation", reservationId],
    queryFn: () => getReservation(reservationId),
  })
}

export function useCreateReservation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createReservation,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["reservations"] }),
  })
}

export function useUpdateReservationStatus(reservationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (status: ReservationStatus) =>
      updateReservationStatus(reservationId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] })
      queryClient.invalidateQueries({ queryKey: ["reservation", reservationId] })
    },
  })
}

export function useTakePayment(reservationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (amount: number) => takePayment(reservationId, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] })
      queryClient.invalidateQueries({ queryKey: ["reservation", reservationId] })
    },
  })
}
