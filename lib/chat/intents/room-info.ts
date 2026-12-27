import { AssistantRecord } from "@/features/assistant/schema";
import type { ConversationRecord } from "@/features/conversation/schema";
import { PropertyRecord } from "@/features/properties/schema";

import { createMessage } from "../actions/message";
import { PastMessage } from "../type";
import { talkToHuman } from "./talk-to-human";
import { chatWithAgent } from "../ai/agent";

export const roomInfo = async (
  conversation: ConversationRecord,
  property: PropertyRecord,
  assistant: AssistantRecord,
  message: string,
  pastMessages: PastMessage[],
) => {
  if (!assistant.answerQuestions) {
    await talkToHuman(conversation, property, assistant, "room_info");
    return;
  }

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
