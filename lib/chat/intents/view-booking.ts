import type { ConversationRecord } from "@/features/conversation/schema";

export const viewBooking = async (conversation: ConversationRecord) => {
  console.log("view_booking", conversation.id);
};
