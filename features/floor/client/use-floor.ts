import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createFloor, deleteFloor, getFloors, updateFloor } from "../api/floor";
import type { CreateFloor } from "../schema";

export function useFloors(propertyId: string) {
  return useQuery({
    queryKey: ["floors", propertyId, {}],
    queryFn: () => getFloors(propertyId),
    select: (data) => data.items,
  });
}

export function useFloorPage(propertyId: string, query: Parameters<typeof getFloors>[1]) {
  return useQuery({
    queryKey: ["floors", propertyId, query],
    queryFn: () => getFloors(propertyId, query),
    placeholderData: keepPreviousData,
  });
}

// Without a floor id it creates one.
export function useSaveFloor(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ floorId, values }: { floorId?: string; values: CreateFloor }) =>
      floorId ? updateFloor(floorId, values) : createFloor(propertyId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["floors", propertyId] });
      // Rooms carry their floor's name.
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

export function useDeleteFloor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteFloor,
    meta: { quiet: true },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["floors"] }),
  });
}
