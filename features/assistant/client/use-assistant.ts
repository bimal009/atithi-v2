import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getAssistant, getChatReply, saveAssistant } from "../api/assistant"

export function useAssistant() {
  return useQuery({ queryKey: ["assistant"], queryFn: getAssistant })
}

export function useSaveAssistant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveAssistant,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["assistant"] }),
  })
}

export function useChatReply() {
  return useMutation({ mutationFn: getChatReply })
}
