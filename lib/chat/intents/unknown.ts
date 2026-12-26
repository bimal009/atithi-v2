import type { ConversationRecord } from "@/features/conversation/schema";

export const unknownIntent = async (conversation: ConversationRecord) => {
  console.log("unknown", conversation.id);
};
