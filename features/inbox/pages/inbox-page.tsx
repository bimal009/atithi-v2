"use client"

import { useQueryStates } from "nuqs"

import { PageSkeleton } from "@/components/layout/page"

import { useConversations } from "../client/use-inbox"
import { ConversationList } from "../components/conversation-list"
import { ConversationThread } from "../components/conversation-thread"
import { GuestPanel } from "../components/guest-panel"
import { InboxTabs } from "../components/inbox-tabs"
import { inboxParams } from "../search-params"

export function InboxPage() {
  const [{ tab, chat }, setParams] = useQueryStates(inboxParams)
  const { data: conversations } = useConversations()

  if (!conversations) return <PageSkeleton />

  // On a phone the list shows first. On larger screens the first chat opens by itself.
  const active =
    conversations.find((item) => item.id === chat) ??
    conversations.find((item) => item.state === tab)

  return (
    <div className="flex h-[calc(100svh-3.5rem)] flex-col md:h-[calc(100svh-4.75rem)]">
      <h1 className="sr-only">Inbox</h1>
      <div className="bg-card px-3">
        <InboxTabs />
      </div>
      <div className="flex min-h-0 flex-1">
        <ConversationList
          conversations={conversations}
          activeId={active?.id}
          className={chat ? "hidden md:flex" : "flex"}
        />
        {active ? (
          <div className={chat ? "flex min-w-0 flex-1" : "hidden min-w-0 flex-1 md:flex"}>
            <ConversationThread
              conversation={active}
              onBack={() => setParams({ chat: null })}
            />
            <GuestPanel conversation={active} />
          </div>
        ) : (
          <p className="m-auto hidden text-sm text-muted-foreground md:block">
            Choose a conversation
          </p>
        )}
      </div>
    </div>
  )
}
