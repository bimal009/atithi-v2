import { AssistantRecord } from "@/features/assistant/schema";
import type { ConversationRecord } from "@/features/conversation/schema";
import { PropertyRecord } from "@/features/properties/schema";

import { sendReply } from "../actions/reply";
import { chatWithAgent } from "../ai/agent";
import { PastMessage } from "../type";

export const cancelBooking = async (
  conversation: ConversationRecord,
  property: PropertyRecord,
  assistant: AssistantRecord,
  message: string,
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
