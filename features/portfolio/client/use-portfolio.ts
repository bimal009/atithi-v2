import { useQuery } from "@tanstack/react-query"

import { getAnalytics, getOccupancy, getOverview } from "../api/portfolio"

export function useOverview() {
  return useQuery({ queryKey: ["portfolio", "overview"], queryFn: getOverview })
}

export function useOccupancy() {
  return useQuery({ queryKey: ["portfolio", "occupancy"], queryFn: getOccupancy })
}

export function useAnalytics() {
  return useQuery({ queryKey: ["portfolio", "analytics"], queryFn: getAnalytics })
}
