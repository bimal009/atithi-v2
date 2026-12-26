"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { PlusIcon, SendIcon } from "lucide-react"
import { useQueryState } from "nuqs"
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
import { toast } from "@/components/ui/toast"
import { useCreateConversation } from "@/features/inbox/client/use-inbox"

import { useChatMessages, useSendGuestMessage } from "../client/use-assistant"
import { createChatMessageSchema, type CreateChatMessage } from "../schema"

// For testing: what you type here is sent through the chat API as the guest.
export function GuestChatPage({ propertyId }: { propertyId: string }) {
  // Kept in the address, so a refresh shows the same chat.
  const [conversationId, setConversationId] = useQueryState("chat")
  const { data: messages = [], error } = useChatMessages(conversationId)
  const reply = useSendGuestMessage(propertyId, setConversationId)
  const create = useCreateConversation(propertyId)
  const form = useForm<CreateChatMessage>({
    resolver: zodResolver(createChatMessageSchema),
    defaultValues: { text: "" },
  })

  const send = ({ text }: CreateChatMessage) => {
    // The first message creates the chat, so a second one waits for it.
    if (!conversationId && reply.isPending) return
    form.reset()
    reply.mutate(
      { conversationId, text },
      {
        onError: (problem) => {
          form.setValue("text", text)
          toast.add({ title: problem.message, type: "error" })
        },
      }
    )
  }

  return (
    <div className="m-3 flex h-[calc(100svh-5.75rem)] flex-col overflow-hidden panel">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <div>
          <h1 className="text-base font-semibold">Test chat</h1>
          <p className="text-xs text-muted-foreground">You are writing as the guest.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={create.isPending}
          onClick={() =>
            create.mutate(
              { name: "Website guest" },
              {
                onSuccess: ({ id }) => setConversationId(id),
                onError: (problem) => toast.add({ title: problem.message, type: "error" }),
              }
            )
          }
        >
          <PlusIcon />
          New conversation
        </Button>
      </div>
      <MessageScrollerProvider autoScroll>
        <MessageScroller className="flex-1">
          <MessageScrollerViewport>
            <MessageScrollerContent className="gap-3 p-4">
              {(error || messages.length === 0) && (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  {error ? error.message : "Send a message to start"}
                </p>
              )}
              {messages.map((message) => (
                <MessageScrollerItem key={message.id} className="flex flex-col">
                  <Bubble
                    variant={message.role === "guest" ? "default" : "muted"}
                    align={message.role === "guest" ? "end" : "start"}
                  >
                    <BubbleContent>{message.content}</BubbleContent>
                  </Bubble>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
        </MessageScroller>
      </MessageScrollerProvider>
      <form onSubmit={form.handleSubmit(send)} className="p-3">
        <Controller
          control={form.control}
          name="text"
          render={({ field }) => (
            <InputGroup>
              <InputGroupInput {...field} aria-label="Message" placeholder="Type a message" autoComplete="off" />
              <InputGroupAddon align="inline-end">
                <InputGroupButton type="submit" size="icon-xs" aria-label="Send">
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
