import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getPayments } from "../api/payments";

export function usePayments(
  propertyId: string,
  query: Parameters<typeof getPayments>[1],
) {
  return useQuery({
    queryKey: ["payments", propertyId, query],
    queryFn: () => getPayments(propertyId, query),
    placeholderData: keepPreviousData,
  });
}
