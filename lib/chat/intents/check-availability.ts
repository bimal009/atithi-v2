import type { ConversationRecord } from "@/features/conversation/schema";

export const checkAvailability = async (conversation: ConversationRecord) => {
  console.log("check_availability", conversation.id);
};
