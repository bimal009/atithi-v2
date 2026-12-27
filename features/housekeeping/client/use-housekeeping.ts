import { useMutation, useQueryClient } from "@tanstack/react-query"

import { updateRoom } from "@/features/room/api/room"
import type { UpdateRoom } from "@/features/room/schema"

export function useUpdateCleaningStatus(roomId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: Pick<UpdateRoom, "cleaningStatus">) => updateRoom(roomId, values),
    // The dashboard query, which this screen reads, sits under "reservations".
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["reservations"] }),
        queryClient.invalidateQueries({ queryKey: ["rooms"] }),
      ]),
  })
}
