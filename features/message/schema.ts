import { z } from "zod";

import { CHAT_INTENT, MESSAGE_ROLE, MESSAGE_STATUS, MESSAGE_TYPE } from "@/lib/core/types";

export const messageSchema = z.object({
  id: z.uuid(),
  conversationId: z.uuid(),
  role: MESSAGE_ROLE,
  status: MESSAGE_STATUS,
  isRead: z.boolean(),
  type: MESSAGE_TYPE,
  content: z.string().trim().min(1, "Type a message").max(2000, "2000 characters at most"),
  transcript: z.string().nullable(),
  replyToId: z.uuid().nullable(),
  intent: CHAT_INTENT.nullable(),
  externalMessageId: z.string().nullable(),
  createdAt: z.date(),
});

export type MessageRecord = z.infer<typeof messageSchema>;

export const createMessageSchema = messageSchema.pick({
  type: true,
  content: true,
  replyToId: true,
}).extend({ externalMessageId: messageSchema.shape.externalMessageId.optional() });
export type CreateMessage = z.infer<typeof createMessageSchema>;

export const sendChatSchema = z.object({
  conversationId: messageSchema.shape.conversationId,
  message: messageSchema.shape.content,
  role: messageSchema.shape.role,
  replyToId: messageSchema.shape.replyToId.optional(),
  type: messageSchema.shape.type.optional(),
});
export type SendChat = z.infer<typeof sendChatSchema>;

export const updateMessageSchema = createMessageSchema.partial();
export type UpdateMessage = z.infer<typeof updateMessageSchema>;
