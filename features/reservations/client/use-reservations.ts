import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  createReservation,
  getAllReservations,
  getCalendar,
  getFreeRooms,
  getReservation,
  getReservations,
  takePayment,
  updateReservationStatus,
  type ReservationFilters,
} from "../api/reservations"
import type { PaymentValues, ReservationFormValues, ReservationStatus } from "../schema"

export function useReservations(propertyId: string | null, filters: ReservationFilters) {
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
    enabled: reservationId !== "",
  })
}

export function useCalendar(propertyId: string, query: Parameters<typeof getCalendar>[1]) {
  return useQuery({
    queryKey: ["reservations", propertyId, "calendar", query],
    queryFn: () => getCalendar(propertyId, query),
    placeholderData: keepPreviousData,
  })
}

export function useFreeRooms(propertyId: string, checkIn: string, checkOut: string) {
  return useQuery({
    queryKey: ["reservations", propertyId, "free-rooms", checkIn, checkOut],
    queryFn: () => getFreeRooms(propertyId, checkIn, checkOut),
    enabled: checkIn !== "" && checkOut > checkIn,
  })
}

export function useCreateReservation(propertyId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: ReservationFormValues) => createReservation(propertyId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] })
      queryClient.invalidateQueries({ queryKey: ["guests"] })
      queryClient.invalidateQueries({ queryKey: ["guest"] })
    },
  })
}

export function useUpdateReservationStatus(reservationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (status: ReservationStatus) => updateReservationStatus(reservationId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] })
      queryClient.invalidateQueries({ queryKey: ["reservation", reservationId] })
      queryClient.invalidateQueries({ queryKey: ["guests"] })
      queryClient.invalidateQueries({ queryKey: ["guest"] })
      queryClient.invalidateQueries({ queryKey: ["rooms"] })
      queryClient.invalidateQueries({ queryKey: ["floors"] })
    },
  })
}

export function useTakePayment(reservationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: PaymentValues) => takePayment(reservationId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] })
      queryClient.invalidateQueries({ queryKey: ["reservation", reservationId] })
      queryClient.invalidateQueries({ queryKey: ["guests"] })
      queryClient.invalidateQueries({ queryKey: ["guest"] })
    },
  })
}
