import type { ConversationRecord } from "@/features/conversation/schema";

export const bookRoom = async (conversation: ConversationRecord) => {
  console.log("book_room", conversation.id);
};
