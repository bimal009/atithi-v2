import { eq } from "drizzle-orm";

import type { ConversationRecord } from "@/features/conversation/schema";
import type { MessageType } from "@/lib/core/types";
import { db } from "@/lib/db/db";
import { message } from "@/lib/db/schema";
import { sendToChannel } from "@/lib/integrations/send";
import { captureError } from "@/lib/posthog";
import { createMessage } from "./message";

export const sendReply = async (
  conversation: ConversationRecord,
  content: string,
  type: MessageType = "text",
) => {
  const saved = await createMessage(
    { type, content, replyToId: null },
    conversation.id,
    "bot",
    "processing",
  );
  try {
    const externalMessageId = await sendToChannel(conversation, {
      type,
      content,
    });
    await db
      .update(message)
      .set({ status: "completed", externalMessageId })
      .where(eq(message.id, saved.id));
  } catch (error) {
    captureError(error, {
      propertyId: conversation.propertyId,
      conversationId: conversation.id,
    });
    await db
      .update(message)
      .set({ status: "failed" })
      .where(eq(message.id, saved.id));
  }
};
