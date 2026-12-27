import { after } from "next/server";
import { CHAT_TYPE_SCORE, IntentResult, MessageRole } from "../core/types";
import { redisClient } from "../redis";
import { getConversation } from "./actions/conversation";
import { createMessage, getPastMessages } from "./actions/message";
import { and, eq, inArray } from "drizzle-orm";
import { getIntent } from "./ai/intent";
import { db } from "../db/db";
import {
  conversation as conversationTable,
  message,
  notification,
} from "../db/schema";
import { getCredits, spendCredits } from "../credits";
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
import { describeImage, transcribeAudio } from "./ai/media";
import { messageText } from "./helpers";
import { captureError } from "../posthog";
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
    if (role === "guest") queueAnswer(conversation, property, assistant);

    return newMessage;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to chat");
  }
};

// Guests often write several short messages, so it waits 10 seconds and answers them together.
export const queueAnswer = (
  conversation: ConversationRecord,
  property: PropertyRecord,
  assistant: AssistantRecord,
) => {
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
      captureError(error, {
        propertyId: property.id,
        conversationId: conversation.id,
      });
    }
  });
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

  const credits = await getCredits(property.organizationId);
  if (!credits?.left) {
    await db
      .update(message)
      .set({ status: "processed" })
      .where(inArray(message.id, ids));
    if (credits && assistant.enabled && conversation.handledBy !== "staff") {
      await talkToHuman(conversation, property, assistant, "talk_to_human");
      await reportNoCredits(property);
    }
    return;
  }

  try {
    await Promise.all(claimed.map((msg) => readMedia(msg, property.id)));
    const pastMessages = await getPastMessages(
      conversation.id,
      ids,
      claimed.flatMap((msg) => msg.replyToId ?? []),
    );
    const text = claimed
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((msg) => {
        const replied = pastMessages.find((past) => past.id === msg.replyToId);
        return replied
          ? `[replying to ${replied.role}: ${messageText(replied).slice(0, 300)}]\n${messageText(msg)}`
          : messageText(msg);
      })
      .join("\n");

    const intentResult = await getIntent(text, pastMessages, conversation);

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
      if (!["talk_to_human", "unknown"].includes(intentResult.intent)) {
        await spendCredits("ai_reply", {
          organizationId: property.organizationId,
          propertyId: property.id,
          conversationId: conversation.id,
        });
      }
      // An answered guest is not waiting any more, unless the team was asked to take over.
      await db
        .update(conversationTable)
        .set({ status: "open" })
        .where(
          and(
            eq(conversationTable.id, conversation.id),
            eq(conversationTable.handledBy, "bot"),
          ),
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

const reportNoCredits = async ({ id, organizationId }: PropertyRecord) => {
  const isFirst = await redisClient.set(
    `no-credits:${organizationId}`,
    "1",
    "EX",
    86_400,
    "NX",
  );
  if (!isFirst) return;
  await db.insert(notification).values({
    propertyId: id,
    kind: "payment",
    title: "No credits left",
    description:
      "The assistant has stopped replying. Your team must answer guests until credits are added.",
    href: "/organization/billing",
  });
};

// Puts what a photo or voice message says into words. Only our own copies are opened.
const readMedia = async (
  msg: typeof message.$inferSelect,
  propertyId: string,
) => {
  if (msg.type !== "image" && msg.type !== "voice") return;
  if (!msg.content.startsWith(process.env.IMAGEKIT_URL_ENDPOINT!)) return;
  try {
    if (msg.type === "image") {
      msg.transcript = await describeImage(msg.content, propertyId);
    } else {
      const res = await fetch(msg.content, {
        signal: AbortSignal.timeout(15_000),
      });
      msg.transcript = await transcribeAudio(
        await res.arrayBuffer(),
        propertyId,
      );
    }
    await db
      .update(message)
      .set({ transcript: msg.transcript })
      .where(eq(message.id, msg.id));
  } catch (error) {
    captureError(error, { propertyId, messageId: msg.id });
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
      await bookRoom(conversation, property, assistant, message, pastMessages);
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
      await cancelBooking(
        conversation,
        property,
        assistant,
        message,
        pastMessages,
      );
      break;
    case "view_booking":
      await viewBooking(
        conversation,
        property,
        assistant,
        message,
        pastMessages,
      );
      break;
    case "venue_booking":
      await venueBooking(
        conversation,
        property,
        assistant,
        message,
        pastMessages,
      );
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
