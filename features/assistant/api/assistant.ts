import { api } from "@/lib/api/client";
import { delay } from "@/lib/delay";

import type { CreateAssistant } from "../schema";

export async function getAssistant(propertyId: string) {
  const res = await api.assistant[":propertyId"].$get({
    param: { propertyId },
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function saveAssistant(
  propertyId: string,
  values: CreateAssistant,
) {
  const res = await api.assistant[":propertyId"].$put({
    param: { propertyId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

// Sample replies until the assistant is connected to a model.
export function getChatReply(text: string) {
  const question = text.toLowerCase();
  if (/price|cost|rate|kati/.test(question))
    return delay(
      "A Standard Garden room is NPR 6,400 a night before tax. Which dates do you have in mind?",
    );
  if (/room|available|kotha/.test(question))
    return delay(
      "Yes, we have rooms free. How many people, and from which date?",
    );
  if (/check.?in|check.?out|time/.test(question))
    return delay("Check-in starts at 14:00 and check-out is by 12:00.");
  return delay(
    "I am not sure about that. I will ask our team and they will reply soon.",
  );
}

export async function getChatMessages(conversationId: string) {
  const res = await api.chat[":conversationId"].$get({
    param: { conversationId },
    query: {},
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data.toReversed();
}

export async function sendGuestMessage(
  conversationId: string,
  message: string,
) {
  const res = await api.chat.$post({
    json: { conversationId, message, role: "guest" },
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}
