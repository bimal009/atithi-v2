import { after } from "next/server";
import {
  CHAT_TYPE_SCORE,
  IntentResult,
  MessageRole,
  MessageType,
} from "../core/types";
import { redisClient } from "../redis";
import { getConversation } from "./conversation";
import { createMessage, getPastMessages } from "./message";
import { and, eq, inArray } from "drizzle-orm";
import { getIntent } from "../core/intent";
import { db } from "../db/db";
import { conversation as conversationTable, message } from "../db/schema";
import { ConversationRecord } from "@/features/conversation/schema";
import { bookRoom } from "./intents/book-room";
import { checkAvailability } from "./intents/check-availability";
import { checkPrice } from "./intents/check-price";
import { cancelBooking } from "./intents/cancel-booking";
import { viewBooking } from "./intents/view-booking";
import { venueBooking } from "./intents/venue-booking";
import { hotelInfo } from "./intents/hotel-info";
import { talkToHuman } from "./intents/talk-to-human";
import { greeting } from "./intents/greeting";
import { unknownIntent } from "./intents/unknown";
import { PastMessage } from "./type";
import { PropertyRecord } from "@/features/properties/schema";

export const chat = async (
  conversationId: string,
  property: PropertyRecord,
  message: string,
  role: MessageRole,
  replyToId?: string,
  type: MessageType = "text",
) => {
  try {
    if (!conversationId) {
      throw new Error("Conversation ID is required");
    }
    const conversation = await getConversation(conversationId, property.id);
    if (!conversation) {
      throw new Error("Conversation not found");
    }

    const newMessage = await createMessage(
      { type, content: message, replyToId: replyToId ?? null },
      conversationId,
      property.id,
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
          await processChat(conversation);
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

export const processChat = async (conversation: ConversationRecord) => {
  const claimed = await db
    .update(message)
    .set({ status: "processing" })
    .where(
      and(
        eq(message.conversationId, conversation.id),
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

    const pastMessages = await getPastMessages(conversation.id, ids);
    const intentResult = await getIntent(text, pastMessages.slice(-6));

    if (
      CHAT_TYPE_SCORE[intentResult.type] >
      CHAT_TYPE_SCORE[conversation.chatType]
    ) {
      await db
        .update(conversationTable)
        .set({ chatType: intentResult.type })
        .where(eq(conversationTable.id, conversation.id));
    }

    await processIntent(conversation, intentResult, pastMessages, property);
    await db
      .update(message)
      .set({
        status: "processed",
        intent: intentResult.intent,
      })
      .where(inArray(message.id, ids));
  } catch (error) {
    await db
      .update(message)
      .set({ status: "failed" })
      .where(inArray(message.id, ids));
    throw error;
  }
};

export const processIntent = async (
  conversation: ConversationRecord,
  intent: IntentResult,
  pastMessages: PastMessage[],
  property: PropertyRecord,
) => {
  switch (intent.intent) {
    case "book_room":
      await bookRoom(conversation);
      break;
    case "check_availability":
      await checkAvailability(conversation);
      break;
    case "check_price":
      await checkPrice(conversation);
      break;
    case "cancel_booking":
      await cancelBooking(conversation);
      break;
    case "view_booking":
      await viewBooking(conversation);
      break;
    case "venue_booking":
      await venueBooking(conversation);
      break;
    case "hotel_info":
      await hotelInfo(conversation);
      break;
    case "talk_to_human":
      await talkToHuman(conversation);
      break;
    case "greeting":
      await greeting(conversation);
      break;
    case "unknown":
      await unknownIntent(conversation);
      break;
  }
};

export const getInstruction = (property: PropertyRecord) => {
  const agentIntruction = await db.query.assistant.findFirst({
    where: { propertyId: property.id },
  });
};
