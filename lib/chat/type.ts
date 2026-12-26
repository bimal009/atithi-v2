import { z } from "zod";
import { messageSchema } from "@/features/message/schema";
export const pastMessagesSchema = messageSchema.pick({
  id: true,
  content: true,
  type: true,
  role: true,
  createdAt: true,
  replyToId: true,
});
export type PastMessage = z.infer<typeof pastMessagesSchema>;

export const aiChatSchema = z.object({
  messages: z.array(pastMessagesSchema),
});

export const genericChatResponseSchema = z.object({
  message: z.string(),
});
export type GenericChatResponse = z.infer<typeof genericChatResponseSchema>;
