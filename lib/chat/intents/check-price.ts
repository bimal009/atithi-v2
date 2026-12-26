import type { ConversationRecord } from "@/features/conversation/schema";

export const checkPrice = async (conversation: ConversationRecord) => {
  console.log("check_price", conversation.id);
};
