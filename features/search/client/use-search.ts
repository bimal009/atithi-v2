import { useQuery } from "@tanstack/react-query"

import { getSearchIndex } from "../api/search"

export function useSearchIndex(enabled: boolean) {
  return useQuery({
    queryKey: ["search"],
    queryFn: getSearchIndex,
    enabled,
  })
}
