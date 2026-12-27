"use client"

import { useEffect } from "react"
import { ArrowLeftIcon, CheckIcon, ClockIcon } from "lucide-react"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Message, MessageContent, MessageFooter } from "@/components/ui/message"
import { TwoLine } from "@/components/shared/two-line"
import { UserAvatar } from "@/components/shared/user-avatar"
import { CHANNELS } from "@/lib/constants"

import { useMarkRead, useMessages, useSetConversationState } from "../client/use-inbox"
import { messageLabels, type Conversation } from "../schema"
import { MessageComposer } from "./message-composer"

export function ConversationThread({
  conversation,
  opened,
  onBack,
}: {
  conversation: Conversation
  // Picked by the person, not just shown because it is first in the list.
  opened: boolean
  onBack: () => void
}) {
  const setState = useSetConversationState(conversation.id)
  const { data, error, hasNextPage, fetchNextPage, isFetchingNextPage } = useMessages(conversation.id)
  // The newest page comes first, so the pages are turned round to read downwards.
  const messages = data?.pages.toReversed().flatMap((page) => page.items)
  const isClosed = conversation.state === "Closed"
  const { mutate: markRead } = useMarkRead()
  const unread = opened && conversation.unread

  useEffect(() => {
    if (unread) markRead(conversation.id)
  }, [unread, conversation.id, markRead])

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex h-17 shrink-0 items-center gap-3 border-b px-4">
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
          {(error || messages?.length === 0) && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {error ? error.message : "No messages yet"}
            </p>
          )}
          {!messages && !error && (
            <div role="status" aria-label="Loading messages" className="flex flex-col gap-4">
              <Skeleton className="h-10 w-1/2" />
              <Skeleton className="h-10 w-2/5 self-end" />
              <Skeleton className="h-10 w-1/3" />
            </div>
          )}
          {hasNextPage && (
            <Button variant="outline" size="sm" className="self-center" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
              Load earlier messages
            </Button>
          )}
          {messages?.map((message) => (
            <Message key={message.id} align={message.from === "guest" ? "start" : "end"}>
              <MessageContent className="gap-1">
                <Bubble variant={message.from === "guest" ? "outline" : "default"}>
                  <BubbleContent className={message.from === "guest" ? "bg-white!" : "bg-info! text-white!"}>
                    {/* Only web addresses are opened, because a guest chooses this text. */}
                    {!/^https?:\/\//.test(message.text) ? (
                      <span className="break-words whitespace-pre-wrap">{message.text}</span>
                    ) : message.type === "voice" ? (
                      <audio controls preload="none" src={message.text} className="h-10 max-w-full" />
                    ) : (
                      <a href={message.text} target="_blank" rel="noreferrer noopener" className="break-all underline">
                        {message.type === "image" ? (
                          // The size of a guest's photo is not known.
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={message.text} alt={message.transcript ?? "Photo"} loading="lazy" className="max-h-64 rounded-lg" />
                        ) : message.type === "text" ? (
                          message.text
                        ) : (
                          messageLabels[message.type]
                        )}
                      </a>
                    )}
                    {message.transcript && (
                      <p className="mt-1.5 text-xs opacity-80">{message.transcript}</p>
                    )}
                  </BubbleContent>
                </Bubble>
                <MessageFooter className="px-1 font-normal">
                  {message.author && `${message.author}, `}
                  {message.time}
                  {/* Finished messages need no label. */}
                  {message.status !== "completed" && <span className="capitalize">, {message.status}</span>}
                </MessageFooter>
              </MessageContent>
            </Message>
          ))}
        </div>
      </ScrollArea>
      <MessageComposer key={conversation.id} conversationId={conversation.id} propertyId={conversation.propertyId} />
    </div>
  )
}
