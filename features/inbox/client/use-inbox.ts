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
import type { Conversation, TemplateFormValues } from "../schema"

export function useConversations() {
  return useQuery({ queryKey: ["conversations"], queryFn: getConversations })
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
    mutationFn: (state: Conversation["state"]) =>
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
