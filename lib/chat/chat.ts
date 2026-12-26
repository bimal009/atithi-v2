"use server";

import { after } from "next/server";
import { MessageRole, MessageType } from "../core/types";
import { redisClient } from "../redis";
import { getConversation } from "./conversation";
import { createMessage } from "./message";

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
