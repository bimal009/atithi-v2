import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { delay } from "@/lib/delay";

import { roomTypes } from "../api/data";
import {
  createRoomType,
  deleteRoomType,
  getRoomTypes,
  updateRoomType,
} from "../api/room-type";
import type { RoomTypeFormValues } from "../schema";

// For the screens that still run on sample data.
export function useSampleRoomTypes() {
  return useQuery({
    queryKey: ["sample-room-types"],
    queryFn: () => delay(roomTypes),
  });
}

export function useRoomTypes(propertyId: string) {
  return useQuery({
    queryKey: ["room-types", propertyId, {}],
    queryFn: () => getRoomTypes(propertyId),
    select: (data) => data.items,
  });
}

export function useRoomTypePage(propertyId: string, query: Parameters<typeof getRoomTypes>[1]) {
  return useQuery({
    queryKey: ["room-types", propertyId, query],
    queryFn: () => getRoomTypes(propertyId, query),
    placeholderData: keepPreviousData,
  });
}

export function useCreateRoomType(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: RoomTypeFormValues) =>
      createRoomType(propertyId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["room-types", propertyId] });
      queryClient.invalidateQueries({ queryKey: ["rate-plans"] });
    },
  });
}

export function useUpdateRoomType(roomTypeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: RoomTypeFormValues) =>
      updateRoomType(roomTypeId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["room-types"] });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["floors"] });
      queryClient.invalidateQueries({ queryKey: ["rate-plans"] });
    },
  });
}

export function useDeleteRoomType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteRoomType,
    meta: { quiet: true },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["room-types"] });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["floors"] });
      queryClient.invalidateQueries({ queryKey: ["rate-plans"] });
    },
  });
}
