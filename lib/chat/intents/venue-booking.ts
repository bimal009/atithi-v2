import type { ConversationRecord } from "@/features/conversation/schema";

export const venueBooking = async (conversation: ConversationRecord) => {
  console.log("venue_booking", conversation.id);
};
