import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getRooms, getRoomType, getRoomTypes, saveRoomType } from "../api/rooms"
import type { RoomTypeFormValues } from "../schema"

export function useRooms() {
  return useQuery({ queryKey: ["rooms"], queryFn: getRooms })
}

export function useRoomTypes() {
  return useQuery({ queryKey: ["room-types"], queryFn: getRoomTypes })
}

export function useRoomType(roomTypeId: string) {
  return useQuery({
    queryKey: ["room-type", roomTypeId],
    queryFn: () => getRoomType(roomTypeId),
  })
}

export function useSaveRoomType(roomTypeId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: RoomTypeFormValues) => saveRoomType(roomTypeId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["room-types"] })
      queryClient.invalidateQueries({ queryKey: ["room-type", roomTypeId] })
    },
  })
}
