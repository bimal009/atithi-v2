import type { ConversationRecord } from "@/features/conversation/schema";

export const talkToHuman = async (conversation: ConversationRecord) => {
  console.log("talk_to_human", conversation.id);
};
