import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createRoom, deleteRoom, getRooms, updateRoom } from "../api/room";
import { getSampleRooms } from "../api/sample";
import type { CreateRoom } from "../schema";

// For the screens that still run on sample data.
export function useSampleRooms() {
  return useQuery({ queryKey: ["sample-rooms"], queryFn: getSampleRooms });
}

export function useRooms(propertyId: string) {
  return useQuery({
    queryKey: ["rooms", propertyId, {}],
    queryFn: () => getRooms(propertyId),
    select: (data) => data.items,
  });
}

export function useRoomPage(propertyId: string, query: Parameters<typeof getRooms>[1]) {
  return useQuery({
    queryKey: ["rooms", propertyId, query],
    queryFn: () => getRooms(propertyId, query),
    placeholderData: keepPreviousData,
  });
}

export function useCreateRoom(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: CreateRoom) => createRoom(propertyId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["floors"] });
    },
  });
}

export function useUpdateRoom(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: CreateRoom) => updateRoom(roomId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["floors"] });
    },
  });
}

export function useDeleteRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteRoom,
    meta: { quiet: true },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["floors"] });
    },
  });
}
