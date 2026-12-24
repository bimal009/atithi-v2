import { useQuery } from "@tanstack/react-query"

import { getNextNights } from "../api/dashboard"

export function useNextNights() {
  return useQuery({ queryKey: ["next-nights"], queryFn: getNextNights })
}
