import { useQuery } from "@tanstack/react-query"

import { getRooms } from "../api/room"

export function useRooms() {
  return useQuery({ queryKey: ["rooms"], queryFn: getRooms })
}
