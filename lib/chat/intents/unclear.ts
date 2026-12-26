import type { ConversationRecord } from "@/features/conversation/schema";
import { createMessage } from "../db/message";

// Asks the guest what they meant.
export const unclearIntent = async (
  conversation: ConversationRecord,
  clarification: string | null,
) => {
  if (!clarification) return;
  await createMessage(
    { type: "text", content: clarification, replyToId: null },
    conversation.id,
    "bot",
  );
};
