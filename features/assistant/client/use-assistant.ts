import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createConversation } from "@/features/inbox/api/inbox";

import {
  getAssistant,
  getChatMessages,
  getChatReply,
  saveAssistant,
  sendGuestMessage,
} from "../api/assistant";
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
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["assistant", propertyId] }),
  });
}

export function useChatMessages(conversationId: string | null) {
  return useQuery({
    queryKey: ["chat", conversationId],
    queryFn: () => getChatMessages(conversationId!),
    enabled: conversationId !== null,
    refetchInterval: 3000,
  });
}

// The first message starts the conversation.
export function useSendGuestMessage(
  propertyId: string,
  onStarted: (id: string) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      conversationId,
      text,
    }: {
      conversationId: string | null;
      text: string;
    }) => {
      let id = conversationId;
      if (!id) {
        id = (await createConversation(propertyId, { name: "Website guest" }))
          .id;
        onStarted(id);
      }
      return sendGuestMessage(id, text);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["chat"] }),
  });
}

export function useChatReply() {
  return useMutation({ mutationFn: getChatReply });
}
