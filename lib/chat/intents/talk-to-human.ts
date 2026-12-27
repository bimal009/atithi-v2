import type { AssistantRecord } from "@/features/assistant/schema";
import type { ConversationRecord } from "@/features/conversation/schema";
import type { PropertyRecord } from "@/features/properties/schema";
import type { ChatIntent } from "@/lib/core/types";
import { createMessage } from "../actions/message";
import { assignMember } from "../actions/members";

export const talkToHuman = async (
  conversation: ConversationRecord,
  property: PropertyRecord,
  assistant: AssistantRecord,
  intent: ChatIntent,
) => {
  let content =
    "I can help with rooms, prices, bookings, venues and hotel information. What would you like to know?";

  if (intent !== "unknown") {
    const memberId = await assignMember(property, conversation, assistant);
    content = memberId
      ? "Sure, someone from our team will reply to you here."
      : `Sorry, I couldn't reach our team right now. Please call ${property.phone}.`;
  }

  await createMessage(
    { type: "text", content, replyToId: null },
    conversation.id,
    "bot",
  );
};
