import type { InferResponseType } from "hono/client"

import { api } from "@/lib/api/client"
import { delay } from "@/lib/delay"
import { todayDate } from "@/lib/format"

import {
  messageLabels,
  type Conversation,
  type QuickReplyFormValues,
  type TemplateFormValues,
} from "../schema"

import { quickReplies, templates } from "./data"

type Row = Extract<
  InferResponseType<(typeof api.inbox)[":propertyId"]["$get"]>,
  { success: true }
>["data"][number]

// Hotels run on Nepal time. Today's messages show the hour, older ones the day too.
const clock = (value: string) => {
  const date = new Date(value)
  const timeZone = "Asia/Kathmandu"
  const sameDay = date.toLocaleDateString("en-CA", { timeZone }) === todayDate()
  return date.toLocaleString("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    ...(!sameDay && { day: "numeric", month: "short" }),
  })
}

const since = (value: string) => {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 60000))
  if (minutes < 60) return `${minutes} min`
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h`
  return `${Math.floor(minutes / 1440)} d`
}

const capital = (value: string) => value[0].toUpperCase() + value.slice(1)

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
  // The API sends the newest first.
  messages: row.messages.toReversed().map((item) => ({
    id: item.id,
    from: item.role === "guest" ? "guest" : "team",
    author: item.role === "bot" ? "Booking assistant" : undefined,
    type: item.type,
    text: item.content,
    time: clock(item.createdAt),
  })),
})

export async function getConversations(propertyId: string) {
  const res = await api.inbox[":propertyId"].$get({ param: { propertyId } })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data.map(toConversation)
}

export async function sendMessage(conversationId: string, text: string) {
  const res = await api.inbox.conversation[":conversationId"].message.$post({
    param: { conversationId },
    json: { text },
  })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function setConversationState(conversationId: string, state: "Open" | "Closed") {
  const res = await api.inbox.conversation[":conversationId"].$patch({
    param: { conversationId },
    json: { status: state === "Closed" ? "closed" : "open" },
  })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getWaitingChats() {
  const res = await api.inbox.waiting.$get()
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data.map((row) => {
    const chat = toConversation(row)
    const last = chat.messages.findLast((item) => item.from === "guest")
    return {
      id: chat.id,
      guest: chat.guest,
      channel: chat.channel,
      text: !last ? "" : last.type === "text" ? last.text : messageLabels[last.type],
      property: chat.property,
      propertyId: chat.propertyId,
      waiting: chat.waiting!,
    }
  })
}

export const getTemplates = () => delay(templates.map((item) => ({ ...item })))

export function saveTemplate(templateId: string, values: TemplateFormValues) {
  const template = templates.find((item) => item.id === templateId)!
  return delay(Object.assign(template, values, { updated: "2026-12-23" }))
}

export const getQuickReplies = () => delay([...quickReplies])

export function addQuickReply(values: QuickReplyFormValues) {
  const reply = { ...values, used: 0 }
  quickReplies.unshift(reply)
  return delay(reply)
}
