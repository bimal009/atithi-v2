import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  createQuickReply,
  deleteQuickReply,
  deleteTemplate,
  submitTemplate,
  createTemplate,
  createConversation,
  getConversation,
  getMessages,
  getConversations,
  getQuickReplies,
  getTemplates,
  getWaitingChats,
  markRead,
  updateTemplate,
  sendMessage,
  setConversationState,
} from "../api/inbox"
import type { NewConversationValues, QuickReplyFormValues, ReplyValues, TemplateFormValues } from "../schema"

export function useConversations(propertyId: string, query: Parameters<typeof getConversations>[1]) {
  return useQuery({
    queryKey: ["conversations", propertyId, query],
    queryFn: () => getConversations(propertyId, query),
    placeholderData: keepPreviousData,
    // New messages arrive from outside, so the list is checked again often.
    refetchInterval: 5000,
  })
}

export function useConversation(conversationId: string | null) {
  return useQuery({
    queryKey: ["conversations", "one", conversationId],
    queryFn: () => getConversation(conversationId!),
    enabled: conversationId !== null,
    refetchInterval: 5000,
  })
}

// Older messages are loaded a page at a time, when asked for.
export function useMessages(conversationId: string) {
  return useInfiniteQuery({
    queryKey: ["conversations", "messages", conversationId],
    queryFn: ({ pageParam }) => getMessages(conversationId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (last.hasNext ? pages.length + 1 : undefined),
    refetchInterval: 5000,
  })
}

export function useCreateConversation(propertyId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: NewConversationValues) => createConversation(propertyId, values),
    // Waits for the new list, so the conversation is there when it gets opened.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["conversations"] }),
  })
}

export function useWaitingChats(query: Parameters<typeof getWaitingChats>[0]) {
  return useQuery({
    queryKey: ["conversations", "waiting", query],
    queryFn: () => getWaitingChats(query),
    placeholderData: keepPreviousData,
  })
}

export function useMarkRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] })
      queryClient.invalidateQueries({ queryKey: ["notifications"] })
    },
  })
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: ReplyValues) => sendMessage(conversationId, values),
    onSettled: () =>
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

export function useTemplates(propertyId: string, query: Parameters<typeof getTemplates>[1]) {
  return useQuery({
    queryKey: ["templates", propertyId, query],
    queryFn: () => getTemplates(propertyId, query),
    placeholderData: keepPreviousData,
  })
}

export function useSaveTemplate(propertyId: string, templateId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: TemplateFormValues) =>
      templateId ? updateTemplate(templateId, values) : createTemplate(propertyId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["templates"] }),
  })
}

export function useSubmitTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: submitTemplate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["templates"] }),
  })
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteTemplate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["templates"] }),
  })
}

export function useDeleteQuickReply() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteQuickReply,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["quick-replies"] }),
  })
}

export function useQuickReplies(propertyId: string, query: Parameters<typeof getQuickReplies>[1]) {
  return useQuery({
    queryKey: ["quick-replies", propertyId, query],
    queryFn: () => getQuickReplies(propertyId, query),
    placeholderData: keepPreviousData,
  })
}

export function useAddQuickReply(propertyId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: QuickReplyFormValues) => createQuickReply(propertyId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["quick-replies"] }),
  })
}
