import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createKnowledge, deleteKnowledge, getKnowledge, updateKnowledge } from "../api/knowledge";
import type { KnowledgeFormValues } from "../knowledge";

export function useKnowledge(propertyId: string, query: Parameters<typeof getKnowledge>[1]) {
  return useQuery({
    queryKey: ["knowledge", propertyId, query],
    queryFn: () => getKnowledge(propertyId, query),
    placeholderData: keepPreviousData,
  });
}

// Without an id it creates one.
export function useSaveKnowledge(propertyId: string, knowledgeId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: KnowledgeFormValues) =>
      knowledgeId ? updateKnowledge(knowledgeId, values) : createKnowledge(propertyId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["knowledge"] }),
  });
}

export function useDeleteKnowledge() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteKnowledge,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["knowledge"] }),
  });
}
