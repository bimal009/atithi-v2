import type { AssistantRecord } from "@/features/assistant/schema";
import type { ConversationRecord } from "@/features/conversation/schema";
import type { PropertyRecord } from "@/features/properties/schema";
import { sendReply } from "../actions/reply";
import { PastMessage } from "../type";
import { talkToHuman } from "./talk-to-human";

export const unclearIntent = async (
  conversation: ConversationRecord,
  property: PropertyRecord,
  assistant: AssistantRecord,
  pastMessages: PastMessage[],
  clarification: string | null,
) => {
  const lastGuest = pastMessages.findLast((m) => m.role === "guest");

  if (!clarification || lastGuest?.intent === "unclear") {
    await talkToHuman(conversation, property, assistant, "unclear");
    return;
  }

  await sendReply(conversation, clarification);
};
