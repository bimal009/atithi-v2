import type { InferResponseType } from "hono/client";

import { api } from "@/lib/api/client";
import { todayDate } from "@/lib/format";

import {
  messageLabels,
  type Conversation,
  type Message,
  type NewConversationValues,
  type QuickReplyFormValues,
  type ReplyValues,
  type TemplateFormValues,
} from "../schema";

type Row = Extract<
  InferResponseType<(typeof api.inbox)[":propertyId"]["$get"]>,
  { success: true }
>["data"][number];

// Hotels run on Nepal time. Today's messages show the hour, older ones the day too.
const clock = (value: string) => {
  const date = new Date(value);
  const timeZone = "Asia/Kathmandu";
  const sameDay =
    date.toLocaleDateString("en-CA", { timeZone }) === todayDate();
  return date.toLocaleString("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    ...(!sameDay && { day: "numeric", month: "short" }),
  });
};

const since = (value: string) => {
  const minutes = Math.max(
    1,
    Math.round((Date.now() - new Date(value).getTime()) / 60000),
  );
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h`;
  return `${Math.floor(minutes / 1440)} d`;
};

const capital = (value: string) => value[0].toUpperCase() + value.slice(1);

const toConversation = (row: Row): Conversation => ({
  id: row.id,
  guest: row.contactName ?? `Guest ${row.externalContactId.slice(-4)}`,
  channel: row.channel === "website" ? "direct" : row.channel,
  tag: capital(row.chatType),
  time: clock(row.lastMessageAt),
  waiting: row.status === "waiting" ? since(row.lastMessageAt) : null,
  property: row.property.name,
  propertyId: row.property.id,
  state: capital(row.status) as Conversation["state"],
  // The newest message is unread until someone opens the chat.
  unread: row.messages.some((item) => !item.isRead),
  // Only the last message comes with a conversation, for the list.
  preview: row.messages
    .map((item) =>
      item.type === "text" ? item.content : messageLabels[item.type],
    )
    .join(""),
});

export async function getConversations(
  propertyId: string,
  query: NonNullable<
    Parameters<(typeof api.inbox)[":propertyId"]["$get"]>[0]
  >["query"],
) {
  const res = await api.inbox[":propertyId"].$get({
    param: { propertyId },
    query,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  const counts = Object.fromEntries(
    (body.stats ?? []).map((item) => [item.key, item.value]),
  );
  return {
    items: body.data.map(toConversation),
    total: body.meta.total,
    counts,
  };
}

// For a chat opened by a link that is not on the current page of the list.
export async function getConversation(conversationId: string) {
  const res = await api.inbox.conversation[":conversationId"].$get({
    param: { conversationId },
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return toConversation(body.data);
}

export async function getMessages(conversationId: string, page: number) {
  const res = await api.inbox.conversation[":conversationId"].messages.$get({
    param: { conversationId },
    query: { page: String(page) },
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  const items: Message[] = body.data.toReversed().map((item) => ({
    id: item.id,
    from: item.role === "guest" ? "guest" : "team",
    author: item.role === "bot" ? "Booking assistant" : undefined,
    status: item.status,
    type: item.type,
    text: item.content,
    transcript: item.transcript,
    time: clock(item.createdAt),
  }));
  return { items, hasNext: body.meta.hasNext };
}

export async function createConversation(
  propertyId: string,
  values: NewConversationValues,
) {
  const res = await api.inbox[":propertyId"].$post({
    param: { propertyId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function markRead(conversationId: string) {
  const res = await api.inbox.conversation[":conversationId"].read.$post({ param: { conversationId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function sendMessage(conversationId: string, values: ReplyValues) {
  const res = await api.inbox.conversation[":conversationId"].message.$post({
    param: { conversationId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function setConversationState(
  conversationId: string,
  state: "Open" | "Closed",
) {
  const res = await api.inbox.conversation[":conversationId"].$patch({
    param: { conversationId },
    json: { status: state === "Closed" ? "closed" : "open" },
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function getWaitingChats(
  query: NonNullable<Parameters<typeof api.inbox.waiting.$get>[0]>["query"],
) {
  const res = await api.inbox.waiting.$get({ query });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  const items = body.data.map((row) => {
    const chat = toConversation(row);
    return {
      id: chat.id,
      guest: chat.guest,
      channel: chat.channel,
      text: chat.preview,
      property: chat.property,
      propertyId: chat.propertyId,
      waiting: chat.waiting!,
    };
  });
  const counts = Object.fromEntries(
    (body.stats ?? []).map((item) => [item.key, item.value]),
  );
  return { items, total: body.meta.total, counts };
}

export async function getTemplates(
  propertyId: string,
  query: NonNullable<Parameters<(typeof api.reply.template)[":propertyId"]["$get"]>[0]>["query"],
) {
  const res = await api.reply.template[":propertyId"].$get({ param: { propertyId }, query });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return { items: body.data, total: body.meta.total };
}

export async function createTemplate(propertyId: string, values: TemplateFormValues) {
  const res = await api.reply.template[":propertyId"].$post({ param: { propertyId }, json: values });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function updateTemplate(templateId: string, values: TemplateFormValues) {
  const res = await api.reply.template[":templateId"].$patch({ param: { templateId }, json: values });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function submitTemplate(templateId: string) {
  const res = await api.reply.template[":templateId"].submit.$post({ param: { templateId } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function deleteTemplate(templateId: string) {
  const res = await api.reply.template[":templateId"].$delete({ param: { templateId } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function deleteQuickReply(quickReplyId: string) {
  const res = await api.reply.quick[":quickReplyId"].$delete({ param: { quickReplyId } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function getQuickReplies(
  propertyId: string,
  query: NonNullable<Parameters<(typeof api.reply.quick)[":propertyId"]["$get"]>[0]>["query"],
) {
  const res = await api.reply.quick[":propertyId"].$get({ param: { propertyId }, query });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return { items: body.data, total: body.meta.total };
}

export async function createQuickReply(propertyId: string, values: QuickReplyFormValues) {
  const res = await api.reply.quick[":propertyId"].$post({ param: { propertyId }, json: values });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}
