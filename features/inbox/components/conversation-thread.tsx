"use client"

import { ArrowLeftIcon, CheckIcon, ClockIcon, LockIcon } from "lucide-react"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Message, MessageContent, MessageFooter } from "@/components/ui/message"
import { TwoLine } from "@/components/shared/two-line"
import { UserAvatar } from "@/components/shared/user-avatar"
import { CHANNELS } from "@/lib/constants"

import { useSetConversationState } from "../client/use-inbox"
import type { Conversation } from "../schema"
import { MessageComposer } from "./message-composer"

export function ConversationThread({
  conversation,
  onBack,
}: {
  conversation: Conversation
  onBack: () => void
}) {
  const setState = useSetConversationState(conversation.id)
  const isClosed = conversation.state === "Closed"

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex h-15 shrink-0 items-center gap-3 border-b bg-card px-4">
        <Button
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          aria-label="Back to conversations"
          onClick={onBack}
        >
          <ArrowLeftIcon />
        </Button>
        <UserAvatar name={conversation.guest} />
        <div className="min-w-0 flex-1 text-sm">
          <TwoLine
            title={conversation.guest}
            description={`${conversation.tag}, ${CHANNELS[conversation.channel].name}`}
          />
        </div>
        {conversation.waiting && (
          <span className="hidden items-center gap-1.5 text-xs font-medium text-warning sm:inline-flex">
            <ClockIcon className="size-3.5" />
            Waiting {conversation.waiting}
          </span>
        )}
        <Button
          variant="outline"
          size="sm"
          disabled={setState.isPending}
          onClick={() => setState.mutate(isClosed ? "Open" : "Closed")}
        >
          <CheckIcon />
          {isClosed ? "Reopen" : "Close"}
        </Button>
      </div>
      <ScrollArea className="flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0 flex-1">
        <div className="flex flex-col gap-4 p-4 md:p-5">
          {conversation.messages.map((message) => (
            <Message key={message.id} align={message.from === "guest" ? "start" : "end"}>
              <MessageContent className="gap-1">
                <Bubble
                  variant={
                    message.from === "guest"
                      ? "outline"
                      : message.from === "note"
                        ? "secondary"
                        : "default"
                  }
                >
                  <BubbleContent
                    className={
                      message.from === "guest"
                        ? "bg-card!"
                        : message.from === "note"
                          ? "bg-warning-muted!"
                          : "bg-foreground! text-background!"
                    }
                  >
                    {message.from === "note" && (
                      <span className="mb-0.5 flex items-center gap-1 text-xs font-semibold text-warning">
                        <LockIcon className="size-3" />
                        Team note, the guest cannot see this
                      </span>
                    )}
                    {message.text}
                  </BubbleContent>
                </Bubble>
                <MessageFooter className="px-1 font-normal">
                  {message.author && `${message.author}, `}
                  {message.time}
                </MessageFooter>
              </MessageContent>
            </Message>
          ))}
        </div>
      </ScrollArea>
      <MessageComposer key={conversation.id} conversationId={conversation.id} />
    </div>
  )
}
