"use client"

import { useQueryStates } from "nuqs"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChannelIcon } from "@/components/shared/channel-label"
import { SearchInput } from "@/components/shared/filters"
import { UserAvatar } from "@/components/shared/user-avatar"
import { cn } from "@/lib/utils"

import type { Conversation } from "../schema"
import { inboxParams, inboxTabs } from "../search-params"

export function ConversationList({
  conversations,
  activeId,
  className,
}: {
  conversations: Conversation[]
  activeId?: string
  className?: string
}) {
  const [{ tab, q }, setParams] = useQueryStates(inboxParams)
  const items = conversations.filter(
    (item) => item.state === tab && item.guest.toLowerCase().includes(q.toLowerCase())
  )

  return (
    <div className={cn("flex w-full shrink-0 flex-col border-r bg-card md:w-80", className)}>
      <div className="flex flex-col gap-2 border-b p-3 pb-1">
        <div className="*:w-full!">
          <SearchInput placeholder="Search guests" value={q} onChange={(value) => setParams({ q: value })} />
        </div>
        <Tabs value={tab} onValueChange={(value) => setParams({ tab: value })}>
          <TabsList variant="line">
            {inboxTabs.map((name) => (
              <TabsTrigger key={name} value={name}>
                {name}
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {conversations.filter((item) => item.state === name).length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      <ScrollArea className="flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0 flex-1">
        <ul className="divide-y">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-current={item.id === activeId}
                onClick={() => setParams({ chat: item.id })}
                className="flex w-full gap-3 px-4 py-3 text-left hover:bg-muted aria-current:bg-accent"
              >
                <span className="relative self-start">
                  <UserAvatar name={item.guest} className="size-9" />
                  <span className="absolute -right-1 -bottom-1 rounded-full bg-card p-0.5">
                    <ChannelIcon channel={item.channel} size={13} />
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between gap-2">
                    <span className="truncate text-sm font-medium">{item.guest}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {item.time}
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-xs">
                    {item.messages.findLast((message) => message.from !== "note")!.text}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{item.tag}</span>
                </span>
              </button>
            </li>
          ))}
          {items.length === 0 && (
            <li className="px-4 py-10 text-center text-sm text-muted-foreground">
              No conversations here
            </li>
          )}
        </ul>
      </ScrollArea>
    </div>
  )
}
