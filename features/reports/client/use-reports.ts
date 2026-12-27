import { useQuery } from "@tanstack/react-query"

import { getReports } from "../api/reports"

export function useReports(propertyId: string) {
  return useQuery({
    queryKey: ["reservations", propertyId, "reports"],
    queryFn: () => getReports(propertyId),
    staleTime: 0,
  })
}
