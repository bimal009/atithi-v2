import { after } from "next/server";
import { MessageRole, MessageType } from "../core/types";
import { redisClient } from "../redis";
import { getConversation } from "./conversation";
import { createMessage } from "./message";
import { and, eq, inArray } from "drizzle-orm";
import { getIntent } from "../core/intent";
import { db } from "../db/db";
import { message } from "../db/schema";
export const chat = async (
  conversationId: string,
  propertyId: string,
  message: string,
  role: MessageRole,
  replyToId?: string,
  type: MessageType = "text",
) => {
  try {
    if (!conversationId) {
      throw new Error("Conversation ID is required");
    }
    const conversation = await getConversation(conversationId, propertyId);
    if (!conversation) {
      throw new Error("Conversation not found");
    }

    const newMessage = await createMessage(
      { type, content: message, replyToId: replyToId ?? null },
      conversationId,
      propertyId,
      role,
    );

    if (role === "guest") {
      after(async () => {
        try {
          const isFirst = await redisClient.set(
            `chat:${conversationId}`,
            "1",
            "EX",
            5,
            "NX",
          );
          if (!isFirst) return;

          await new Promise((r) => setTimeout(r, 5000));
          await processChat(conversationId);
        } catch (error) {
          console.error(error);
        }
      });
    }

    return newMessage;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to chat");
  }
};

export const processChat = async (conversationId: string) => {
  const claimed = await db
    .update(message)
    .set({ status: "processing" })
    .where(
      and(
        eq(message.conversationId, conversationId),
        eq(message.role, "guest"),
        eq(message.status, "pending"),
      ),
    )
    .returning();

  if (!claimed.length) return;

  const ids = claimed.map((msg) => msg.id);

  try {
    const text = claimed
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((msg) => msg.content)
      .join("\n");

    const intentResult = await getIntent(text);
    console.log(intentResult); // save it and reply here

    await db
      .update(message)
      .set({ status: "processed" })
      .where(inArray(message.id, ids));
  } catch (error) {
    await db
      .update(message)
      .set({ status: "failed" })
      .where(inArray(message.id, ids));
    throw error;
  }
};
