import { api } from "@/lib/api/client";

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
