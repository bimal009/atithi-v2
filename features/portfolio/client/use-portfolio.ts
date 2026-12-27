import { useQuery } from "@tanstack/react-query"

import { getPortfolio } from "../api/portfolio"

// One request for the overview, calendar and analytics screens.
export function usePortfolio() {
  return useQuery({
    queryKey: ["reservations", "portfolio"],
    queryFn: getPortfolio,
    staleTime: 0,
  })
}
