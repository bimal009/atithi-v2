import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  addQuickReply,
  getConversations,
  getQuickReplies,
  getTemplates,
  getWaitingChats,
  saveTemplate,
  sendMessage,
  setConversationState,
} from "../api/inbox"
import type { TemplateFormValues } from "../schema"

export function useConversations(propertyId: string) {
  return useQuery({
    queryKey: ["conversations", propertyId],
    queryFn: () => getConversations(propertyId),
    // New messages arrive from outside, so the list is checked again often.
    refetchInterval: 5000,
  })
}

export function useWaitingChats() {
  return useQuery({ queryKey: ["conversations", "waiting"], queryFn: getWaitingChats })
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (text: string) => sendMessage(conversationId, text),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["conversations"] }),
  })
}

export function useSetConversationState(conversationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (state: "Open" | "Closed") =>
      setConversationState(conversationId, state),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["conversations"] }),
  })
}

export function useTemplates() {
  return useQuery({ queryKey: ["templates"], queryFn: getTemplates })
}

export function useSaveTemplate(templateId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: TemplateFormValues) => saveTemplate(templateId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["templates"] }),
  })
}

export function useQuickReplies() {
  return useQuery({ queryKey: ["quick-replies"], queryFn: getQuickReplies })
}

export function useAddQuickReply() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: addQuickReply,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["quick-replies"] }),
  })
}
