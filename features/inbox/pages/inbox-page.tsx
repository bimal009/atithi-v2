"use client"

import { useQueryStates } from "nuqs"

import { PageSkeleton } from "@/components/layout/page"

import { useConversation, useConversations } from "../client/use-inbox"
import { ConversationList } from "../components/conversation-list"
import { ConversationThread } from "../components/conversation-thread"
import { GuestPanel } from "../components/guest-panel"
import { InboxTabs } from "../components/inbox-tabs"
import { inboxParams } from "../search-params"

export function InboxPage({ propertyId }: { propertyId: string }) {
  const [{ tab, chat, q, page }, setParams] = useQueryStates(inboxParams)
  const status = tab.toLowerCase() as Lowercase<typeof tab>
  const { data, error } = useConversations(propertyId, { q, status, page: String(page) })
  const onPage = data?.items.find((item) => item.id === chat)
  const { data: opened } = useConversation(data && chat && !onPage ? chat : null)

  if (!data) {
    return error ? <p className="m-auto text-sm text-muted-foreground">{error.message}</p> : <PageSkeleton variant="inbox" />
  }

  // On a phone the list shows first. On larger screens the first chat opens by itself.
  const active = onPage ?? (chat ? opened : data.items[0])

  return (
    <div className="flex h-[calc(100svh-5rem)] flex-col m-3 overflow-hidden panel">
      <h1 className="sr-only">Inbox</h1>
      <div className="border-b p-3">
        <InboxTabs propertyId={propertyId} />
      </div>
      <div className="flex min-h-0 flex-1">
        <ConversationList
          propertyId={propertyId}
          conversations={data.items}
          counts={data.counts}
          total={data.total}
          activeId={active?.id}
          className={chat ? "hidden md:flex" : "flex"}
        />
        {active ? (
          <div className={chat ? "flex min-w-0 flex-1" : "hidden min-w-0 flex-1 md:flex"}>
            <ConversationThread
              conversation={active}
              opened={chat === active.id}
              onBack={() => setParams({ chat: null })}
            />
            <GuestPanel propertyId={propertyId} conversation={active} />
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
