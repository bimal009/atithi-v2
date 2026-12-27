import "server-only";

import { and, eq } from "drizzle-orm";

import {
  CreateConversation,
  ConversationRecord,
  UpdateConversation,
} from "@/features/conversation/schema";
import { db } from "../../db/db";
import { conversation } from "../../db/schema";

export const createConversation = async (
  data: CreateConversation,
  propertyId: string,
): Promise<ConversationRecord> => {
  try {
    const [newConversation] = await db
      .insert(conversation)
      .values({
        propertyId,
        externalContactId: data.externalContactId,
        channel: data.channel,
        integrationId: data.integrationId,
        contactName: data.contactName,
      })
      .returning();
    return newConversation;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to create conversation");
  }
};

export const getConversation = async (
  conversationId: string,
  propertyId: string,
): Promise<ConversationRecord> => {
  try {
    const conversation = await db.query.conversation.findFirst({
      where: { id: conversationId, propertyId },
    });
    if (!conversation) {
      throw new Error("Conversation not found");
    }
    return conversation;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to get conversation");
  }
};

export const getConversations = async (
  propertyId: string,
): Promise<ConversationRecord[]> => {
  try {
    return await db.query.conversation.findMany({
      where: { propertyId },
      orderBy: { lastMessageAt: "desc" },
    });
  } catch (error) {
    console.error(error);
    throw new Error("Failed to get conversations");
  }
};

export const updateConversation = async (
  conversationId: string,
  propertyId: string,
  data: UpdateConversation,
): Promise<ConversationRecord> => {
  try {
    const [updated] = await db
      .update(conversation)
      .set(data)
      .where(
        and(
          eq(conversation.id, conversationId),
          eq(conversation.propertyId, propertyId),
        ),
      )
      .returning();
    if (!updated) {
      throw new Error("Conversation not found");
    }
    return updated;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to update conversation");
  }
};

export const deleteConversation = async (
  conversationId: string,
  propertyId: string,
): Promise<string> => {
  try {
    const [deleted] = await db
      .delete(conversation)
      .where(
        and(
          eq(conversation.id, conversationId),
          eq(conversation.propertyId, propertyId),
        ),
      )
      .returning({ id: conversation.id });
    if (!deleted) {
      throw new Error("Conversation not found");
    }
    return deleted.id;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to delete conversation");
  }
};
