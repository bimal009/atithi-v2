import { after } from "next/server";
import { CHAT_TYPE_SCORE, IntentResult, MessageRole } from "../core/types";
import { redisClient } from "../redis";
import { getConversation } from "./actions/conversation";
import { createMessage, getPastMessages } from "./actions/message";
import { and, eq, inArray } from "drizzle-orm";
import { getIntent } from "./ai/intent";
import { db } from "../db/db";
import { conversation as conversationTable, message } from "../db/schema";
import { ConversationRecord } from "@/features/conversation/schema";
import type { CreateMessage } from "@/features/message/schema";
import { bookRoom } from "./intents/book-room";
import { checkAvailability } from "./intents/check-availability";
import { checkPrice } from "./intents/check-price";
import { cancelBooking } from "./intents/cancel-booking";
import { viewBooking } from "./intents/view-booking";
import { venueBooking } from "./intents/venue-booking";
import { hotelInfo } from "./intents/hotel-info";
import { roomInfo } from "./intents/room-info";
import { talkToHuman } from "./intents/talk-to-human";
import { greeting } from "./intents/greeting";
import { unclearIntent } from "./intents/unclear";
import { PastMessage } from "./type";
import { PropertyRecord } from "@/features/properties/schema";
import { AssistantRecord } from "@/features/assistant/schema";

export const chat = async (
  conversation: ConversationRecord,
  property: PropertyRecord,
  assistant: AssistantRecord,
  data: CreateMessage,
  role: MessageRole,
) => {
  try {
    const newMessage = await createMessage(data, conversation.id, role);
    if (role === "guest") {
      after(async () => {
        try {
          const isFirst = await redisClient.set(
            `chat:${conversation.id}`,
            "1",
            "EX",
            10,
            "NX",
          );
          if (!isFirst) return;

          await new Promise((r) => setTimeout(r, 10000));
          const current = await getConversation(conversation.id, property.id);
          await processChat(current, assistant, property);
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

export const processChat = async (
  conversation: ConversationRecord,
  assistant: AssistantRecord,
  property: PropertyRecord,
) => {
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
    const intentResult = await getIntent(text, pastMessages);

    if (
      CHAT_TYPE_SCORE[intentResult.type] >
      CHAT_TYPE_SCORE[conversation.chatType]
    ) {
      await db
        .update(conversationTable)
        .set({ chatType: intentResult.type })
        .where(eq(conversationTable.id, conversation.id));
    }

    if (assistant.enabled !== false && conversation.handledBy !== "staff") {
      await processIntent(
        conversation,
        intentResult,
        pastMessages,
        property,
        assistant,
        text,
      );
    }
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
  assistant: AssistantRecord,
  message: string,
) => {
  switch (intent.intent) {
    case "book_room":
      await bookRoom(conversation);
      break;
    case "check_availability":
      await checkAvailability(
        conversation,
        property,
        assistant,
        message,
        pastMessages,
      );
      break;
    case "check_price":
      await checkPrice(
        conversation,
        property,
        assistant,
        message,
        pastMessages,
      );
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
      await hotelInfo(conversation, property, assistant, message, pastMessages);
      break;
    case "room_info":
      await roomInfo(conversation, property, assistant, message, pastMessages);
      break;
    case "talk_to_human":
      await talkToHuman(conversation, property, assistant, intent.intent);
      break;
    case "greeting":
      await greeting(message, assistant, conversation, property, pastMessages);
      break;
    case "unclear":
      await unclearIntent(
        conversation,
        property,
        assistant,
        pastMessages,
        intent.clarification,
      );
      break;
    case "unknown":
      await talkToHuman(conversation, property, assistant, intent.intent);
      break;
  }
};
