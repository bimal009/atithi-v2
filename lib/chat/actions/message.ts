"use server";

import { and, eq, isNull } from "drizzle-orm";

import {
  CreateMessage,
  MessageRecord,
  UpdateMessage,
} from "@/features/message/schema";
import type { MessageRole, MessageStatus } from "@/lib/core/types";
import { db } from "../../db/db";
import { conversation, message, notification } from "../../db/schema";
import { getConversation } from "./conversation";
import { FALLBACK_MESSAGE } from "../helpers";

export const createMessage = async (
  data: CreateMessage,
  conversationId: string,
  role: MessageRole,
  status: MessageStatus = role === "guest" ? "pending" : "completed",
): Promise<MessageRecord> => {
  try {
    if (data.replyToId) {
      const original = await db.query.message.findFirst({
        where: { id: data.replyToId, conversationId },
      });
      if (!original) {
        throw new Error("Replied message not found");
      }
    }

    return await db.transaction(async (tx) => {
      const [newMessage] = await tx
        .insert(message)
        .values({
          ...data,
          conversationId,
          role,
          status,
          isRead: role !== "guest",
        })
        .returning();
      const [chat] = await tx
        .update(conversation)
        .set({ lastMessageAt: newMessage.createdAt })
        .where(eq(conversation.id, conversationId))
        .returning({ propertyId: conversation.propertyId, contactName: conversation.contactName });
      if (role === "guest") {
        // One unread notification for each chat, so a burst of messages does not fill the list.
        const href = `/properties/${chat.propertyId}/inbox?chat=${conversationId}`;
        await tx
          .delete(notification)
          .where(and(eq(notification.propertyId, chat.propertyId), eq(notification.href, href), isNull(notification.readAt)));
        await tx.insert(notification).values({
          propertyId: chat.propertyId,
          kind: "message",
          title: `Message from ${chat.contactName ?? "a guest"}`,
          description: newMessage.type === "text" || newMessage.type === "link" ? newMessage.content : "Sent an attachment",
          href,
        });
      }
      return newMessage;
    });
  } catch (error) {
    console.error(error);
    throw new Error("Failed to create message");
  }
};

export const getMessage = async (
  messageId: string,
  propertyId: string,
): Promise<MessageRecord> => {
  try {
    const found = await db.query.message.findFirst({
      where: { id: messageId, conversation: { propertyId } },
    });
    if (!found) {
      throw new Error("Message not found");
    }
    return found;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to get message");
  }
};

export const getMessages = async (
  conversationId: string,
  propertyId: string,
): Promise<MessageRecord[]> => {
  try {
    return await db.query.message.findMany({
      where: { conversationId, conversation: { propertyId } },
      orderBy: { createdAt: "asc" },
    });
  } catch (error) {
    console.error(error);
    throw new Error("Failed to get messages");
  }
};

export const updateMessage = async (
  messageId: string,
  propertyId: string,
  data: UpdateMessage,
): Promise<MessageRecord> => {
  try {
    await getMessage(messageId, propertyId);
    const [updated] = await db
      .update(message)
      .set(data)
      .where(eq(message.id, messageId))
      .returning();
    return updated;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to update message");
  }
};

export const deleteMessage = async (
  messageId: string,
  propertyId: string,
): Promise<string> => {
  try {
    await getMessage(messageId, propertyId);
    await db.delete(message).where(eq(message.id, messageId));
    return messageId;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to delete message");
  }
};

export const getPastMessages = async (
  conversationId: string,
  excludeIds: string[],
  limit: number = 5,
): Promise<MessageRecord[]> => {
  const history = await db.query.message.findMany({
    where: {
      conversationId,
      id: { notIn: excludeIds },
      content: { ne: FALLBACK_MESSAGE },
      OR: [{ role: { ne: "guest" } }, { status: { ne: "pending" } }],
    },
    orderBy: { createdAt: "desc" },
    limit,
  });
  return history.reverse();
};
