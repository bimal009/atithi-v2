import type { ConversationRecord } from "@/features/conversation/schema";
import { createMessage } from "../actions/message";
import { chatWithGreetingModel } from "../ai/greeting";
import { AssistantRecord } from "@/features/assistant/schema";
import { PastMessage } from "../type";

export const greeting = async (
  message: string,
  assistant: AssistantRecord,
  conversation: ConversationRecord,
  pastMessages: PastMessage[],
) => {
  const response = await chatWithGreetingModel(
    message,
    assistant,
    pastMessages,
  );
  await createMessage(
    { type: "text", content: response.message, replyToId: null },
    conversation.id,
    "bot",
  );
};
