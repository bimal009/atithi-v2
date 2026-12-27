import { AssistantRecord } from "@/features/assistant/schema";
import type { ConversationRecord } from "@/features/conversation/schema";
import { PropertyRecord } from "@/features/properties/schema";

import { db } from "@/lib/db/db";
import { sendReply } from "../actions/reply";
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
  await sendReply(conversation, response.message);

  const images = await db.query.roomTypeImage.findMany({
    where: {
      roomTypeId: { in: response.roomTypeIds },
      position: 0,
      roomType: { propertyId: property.id },
    },
    with: { file: true },
    limit: 3,
  });
  for (const image of images)
    await sendReply(conversation, image.file.url, "image");
};
