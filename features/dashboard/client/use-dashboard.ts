import { useQuery } from "@tanstack/react-query"

import { getDashboard } from "../api/dashboard"

// Under the "reservations" key, so booking and payment changes refresh it too.
export function useDashboard(propertyId: string) {
  return useQuery({
    queryKey: ["reservations", propertyId, "dashboard"],
    queryFn: () => getDashboard(propertyId),
    // Room changes do not touch this key, so always check again on open.
    staleTime: 0,
  })
}
