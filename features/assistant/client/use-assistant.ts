import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getAssistant, getChatReply, saveAssistant } from "../api/assistant";
import type { CreateAssistant } from "../schema";

export function useAssistant(propertyId: string) {
  return useQuery({
    queryKey: ["assistant", propertyId],
    queryFn: () => getAssistant(propertyId),
  });
}

export function useSaveAssistant(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: CreateAssistant) => saveAssistant(propertyId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["assistant", propertyId] }),
  });
}

export function useChatReply() {
  return useMutation({ mutationFn: getChatReply });
}
