import { AssistantRecord } from "@/features/assistant/schema";
import type { ConversationRecord } from "@/features/conversation/schema";
import { PropertyRecord } from "@/features/properties/schema";

import { createMessage } from "../actions/message";
import { PastMessage } from "../type";
import { chatWithRoomsInfoModel } from "../ai/rooms-info";

export const roomInfo = async (
  conversation: ConversationRecord,
  property: PropertyRecord,
  assistant: AssistantRecord,
  message: string,
  pastMessages: PastMessage[],
) => {
  const response = await chatWithRoomsInfoModel(
    message,
    assistant,
    property,
    pastMessages,
  );
  await createMessage(
    { type: "text", content: response.message, replyToId: null },
    conversation.id,
    "bot",
  );
};
