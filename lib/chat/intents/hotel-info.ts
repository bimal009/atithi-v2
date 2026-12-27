import { AssistantRecord } from "@/features/assistant/schema";
import type { ConversationRecord } from "@/features/conversation/schema";
import { PropertyRecord } from "@/features/properties/schema";
import { chatWithHotelInfoModel } from "../ai/hotelInfo";
import { createMessage } from "../actions/message";
import { PastMessage } from "../type";

export const hotelInfo = async (
  conversation: ConversationRecord,
  property: PropertyRecord,
  assistant: AssistantRecord,
  message: string,
  pastMessages: PastMessage[],
) => {
  const response = await chatWithHotelInfoModel(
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
