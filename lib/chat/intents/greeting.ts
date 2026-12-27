import type { ConversationRecord } from "@/features/conversation/schema";
import { sendReply } from "../actions/reply";
import { chatWithAgent } from "../ai/agent";
import { PropertyRecord } from "@/features/properties/schema";
import { AssistantRecord } from "@/features/assistant/schema";
import { PastMessage } from "../type";

export const greeting = async (
  message: string,
  assistant: AssistantRecord,
  conversation: ConversationRecord,
  property: PropertyRecord,
  pastMessages: PastMessage[],
) => {
  const response = await chatWithAgent(
    message,
    conversation,
    property,
    assistant,
    pastMessages,
  );
  await sendReply(conversation, response.message);
};
