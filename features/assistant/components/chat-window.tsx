"use client"

import { useImperativeHandle, useState, type Ref } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { BotIcon, SendIcon } from "lucide-react"
import { Controller, useForm } from "react-hook-form"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

import { useChatReply } from "../client/use-assistant"
import { createChatMessageSchema, welcomeMessage, type ChatMessage, type CreateChatMessage } from "../schema"

const suggestions = ["Do you have a room?", "What is the price?", "When is check-in?"]

// Lets the test page send a message into the chat.
export type ChatWindowHandle = { send: (text: string) => void }

export function ChatWindow({
  name,
  className,
  ref,
}: {
  name: string
  className?: string
  ref?: Ref<ChatWindowHandle>
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const reply = useChatReply()
  const form = useForm<CreateChatMessage>({
    resolver: zodResolver(createChatMessageSchema),
    defaultValues: { text: "" },
  })

  const send = (text: string) => {
    setMessages((current) => [...current, { id: crypto.randomUUID(), from: "guest", text }])
    form.reset()
    reply.mutate(text, {
      onSuccess: (answer) =>
        setMessages((current) => [...current, { id: crypto.randomUUID(), from: "assistant", text: answer }]),
    })
  }

  useImperativeHandle(ref, () => ({
    send: (text) => {
      if (!reply.isPending) send(text)
    },
  }))

  return (
    <div className={cn("flex h-dvh w-full flex-col bg-background", className)}>
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <BotIcon className="size-5" />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold">{name}</h1>
          <p className="text-xs text-muted-foreground">AI assistant</p>
        </div>
      </header>
      <MessageScrollerProvider autoScroll>
        <MessageScroller className="flex-1">
          <MessageScrollerViewport>
            <MessageScrollerContent className="gap-3 p-4">
              <MessageScrollerItem>
                <Bubble variant="muted">
                  <BubbleContent>{welcomeMessage}</BubbleContent>
                </Bubble>
              </MessageScrollerItem>
              {messages.map((message) => (
                <MessageScrollerItem key={message.id} className="flex flex-col">
                  <Bubble
                    variant={message.from === "guest" ? "default" : "muted"}
                    align={message.from === "guest" ? "end" : "start"}
                  >
                    <BubbleContent>{message.text}</BubbleContent>
                  </Bubble>
                </MessageScrollerItem>
              ))}
              {reply.isPending && (
                <MessageScrollerItem>
                  <Spinner className="text-muted-foreground" />
                </MessageScrollerItem>
              )}
            </MessageScrollerContent>
          </MessageScrollerViewport>
        </MessageScroller>
      </MessageScrollerProvider>
      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2 px-3">
          {suggestions.map((suggestion) => (
            <Button key={suggestion} variant="outline" size="sm" onClick={() => send(suggestion)}>
              {suggestion}
            </Button>
          ))}
        </div>
      )}
      <form onSubmit={form.handleSubmit(({ text }) => send(text))} className="p-3">
        <Controller
          control={form.control}
          name="text"
          render={({ field }) => (
            <InputGroup>
              <InputGroupInput {...field} aria-label="Message" placeholder="Type a message" autoComplete="off" />
              <InputGroupAddon align="inline-end">
                <InputGroupButton type="submit" size="icon-xs" aria-label="Send" disabled={reply.isPending}>
                  <SendIcon />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          )}
        />
      </form>
    </div>
  )
}
