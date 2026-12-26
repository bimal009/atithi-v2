import type { ConversationRecord } from "@/features/conversation/schema";

export const hotelInfo = async (conversation: ConversationRecord) => {
  console.log("hotel_info", conversation.id);
};
