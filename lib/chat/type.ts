import { z } from "zod";
import { messageSchema } from "@/features/message/schema";
export const pastMessagesSchema = messageSchema.pick({
  id: true,
  content: true,
  type: true,
  role: true,
  createdAt: true,
  replyToId: true,
  intent: true,
});
export type PastMessage = z.infer<typeof pastMessagesSchema>;

export const aiChatSchema = z.object({
  messages: z.array(pastMessagesSchema),
});

export const greetingChatResponseSchema = z.object({
  message: z.string(),
});
export type GreetingChatResponse = z.infer<typeof greetingChatResponseSchema>;

export const hotelInfoChatResponseSchema = z.object({
  message: z.string(),
});
export type HotelInfoChatResponse = z.infer<typeof hotelInfoChatResponseSchema>;

export const roomsInfoChatResponseSchema = z.object({
  message: z.string().describe("Reply to the guest. No image links or IDs"),
  roomTypeIds: z
    .array(z.string())
    .describe("IDs of the room types mentioned, copied from the tool result"),
});

export type RoomsInfoChatResponse = z.infer<typeof roomsInfoChatResponseSchema>;
