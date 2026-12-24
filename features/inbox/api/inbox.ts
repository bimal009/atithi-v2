import { delay } from "@/lib/delay"

import type { Conversation, QuickReplyFormValues, TemplateFormValues } from "../schema"
import { getProperties } from "@/features/properties/api/properties"

import { conversations, quickReplies, templates, waitingElsewhere } from "./data"

export const getConversations = () => delay(conversations.map((item) => ({ ...item })))

export function sendMessage(conversationId: string, text: string) {
  const conversation = conversations.find((item) => item.id === conversationId)!
  conversation.messages = [
    ...conversation.messages,
    {
      id: conversation.messages.length + 1,
      from: "team",
      author: "Bimal Pandey",
      text,
      time: "Now",
    },
  ]
  conversation.waiting = null
  conversation.state = "Open"
  return delay(conversation)
}

export function setConversationState(
  conversationId: string,
  state: Conversation["state"]
) {
  const conversation = conversations.find((item) => item.id === conversationId)!
  conversation.state = state
  conversation.waiting = null
  return delay(conversation)
}

export const getWaitingChats = async () => {
  const properties = await getProperties()
  return [
    ...conversations
      .filter((item) => item.state === "Waiting")
      .map((item) => ({
        guest: item.guest,
        channel: item.channel,
        text: item.messages.findLast((message) => message.from === "guest")!.text,
        property: item.property,
        propertyId: "himalayan-retreat",
        waiting: item.waiting!,
      })),
    ...waitingElsewhere,
  ].filter((chat) => properties.some((item) => item.name === chat.property))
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
