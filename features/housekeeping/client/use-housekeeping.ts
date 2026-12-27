import { useMutation, useQueryClient } from "@tanstack/react-query"

import { updateCleaning } from "@/features/room/api/room"
import type { UpdateCleaning } from "@/features/room/schema"

export function useUpdateCleaningStatus(roomId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: UpdateCleaning) => updateCleaning(roomId, values),
    // The dashboard query, which this screen reads, sits under "reservations".
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["reservations"] }),
        queryClient.invalidateQueries({ queryKey: ["rooms"] }),
      ]),
  })
}
