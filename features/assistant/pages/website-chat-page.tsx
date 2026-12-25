"use client"

import { Spinner } from "@/components/ui/spinner"

import { useAssistant } from "../client/use-assistant"
import { ChatWindow } from "../components/chat-window"

export function WebsiteChatPage() {
  const { data: assistant } = useAssistant()

  if (!assistant) return <Spinner className="m-auto" />
  if (!assistant.websiteChat) return <p className="m-auto text-sm text-muted-foreground">Chat is turned off.</p>

  return <ChatWindow name={assistant.name} />
}
