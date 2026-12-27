import { z } from "zod";

import { CHAT_TYPE, CONVERSATION_CHANNEL, CONVERSATION_STATUS, HANDLED_BY } from "@/lib/core/types";

export const conversationSchema = z.object({
  id: z.uuid(),
  propertyId: z.string(),
  channel: CONVERSATION_CHANNEL,
  integrationId: z.uuid().nullable(),
  externalContactId: z.string().min(1),
  contactName: z.string().nullable(),
  status: CONVERSATION_STATUS,
  chatType: CHAT_TYPE,
  handledBy: HANDLED_BY,
  assignedMemberId: z.string().nullable(),
  lastMessageAt: z.date(),
  createdAt: z.date(),
});

export type ConversationRecord = z.infer<typeof conversationSchema>;

export const createConversationSchema = conversationSchema.pick({
  channel: true,
  integrationId: true,
  externalContactId: true,
  contactName: true,
});
export type CreateConversation = z.infer<typeof createConversationSchema>;

export const updateConversationSchema = conversationSchema
  .pick({ status: true, chatType: true, handledBy: true, assignedMemberId: true })
  .partial();
export type UpdateConversation = z.infer<typeof updateConversationSchema>;
