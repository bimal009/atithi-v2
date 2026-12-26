import type { ConversationRecord } from "@/features/conversation/schema";
import { createMessage } from "../message";
import { chatWithGenericModel } from "../models";

export const greeting = async (conversation: ConversationRecord) => {
  const response = await chatWithGenericModel(conversation.id);
  await createMessage(
    { type: "text", content: response.message, replyToId: null },
    conversation.id,
    conversation.propertyId,
    "bot",
  );
};
