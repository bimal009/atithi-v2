import type { ConversationRecord } from "@/features/conversation/schema";
import { createMessage } from "../actions/message";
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
  await createMessage(
    { type: "text", content: response.message, replyToId: null },
    conversation.id,
    "bot",
  );
};
