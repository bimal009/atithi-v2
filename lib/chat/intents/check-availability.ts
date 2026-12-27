import { AssistantRecord } from "@/features/assistant/schema";
import type { ConversationRecord } from "@/features/conversation/schema";
import { PropertyRecord } from "@/features/properties/schema";

import { createMessage } from "../actions/message";
import { chatWithAvailabilityModel } from "../ai/availability";
import { PastMessage } from "../type";
import { talkToHuman } from "./talk-to-human";

export const checkAvailability = async (
  conversation: ConversationRecord,
  property: PropertyRecord,
  assistant: AssistantRecord,
  message: string,
  pastMessages: PastMessage[],
) => {
  if (!assistant.checkRooms) {
    await talkToHuman(conversation, property, assistant, "check_availability");
    return;
  }

  const response = await chatWithAvailabilityModel(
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
