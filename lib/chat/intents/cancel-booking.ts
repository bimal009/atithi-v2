import type { ConversationRecord } from "@/features/conversation/schema";

export const cancelBooking = async (conversation: ConversationRecord) => {
  console.log("cancel_booking", conversation.id);
};
