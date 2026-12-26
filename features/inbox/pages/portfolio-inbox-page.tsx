"use client"

import { useState } from "react"
import Link from "next/link"
import { parseAsString, useQueryState } from "nuqs"

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ChannelIcon } from "@/components/shared/channel-label"
import { TablePagination } from "@/components/shared/table-pagination"
import { CHANNELS } from "@/lib/constants"
import { useProperties } from "@/features/properties/client/use-properties"

import { useWaitingChats } from "../client/use-inbox"

export function PortfolioInboxPage() {
  const [property, setProperty] = useQueryState("property", parseAsString.withDefault("All"))
  const [page, setPage] = useState(1)
  const { data: chats } = useWaitingChats({ property, page: String(page) })
  const { data: properties = [] } = useProperties()

  if (!chats) return <PageSkeleton />

  const waiting = Object.values(chats.counts).reduce((sum, count) => sum + count, 0)

  return (
    <Page>
      <PageHeader
        title="Inbox across properties"
        description={`${waiting} guests are waiting for a reply. Open one to reply in that property's inbox.`}
      />
      <div className="grid items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <ScrollArea className="min-w-0">
          <nav aria-label="Filter by property" className="flex gap-1 lg:flex-col">
            {["All", ...properties.map((item) => item.name)].map((name) => {
              const count = name === "All" ? waiting : (chats.counts[name] ?? 0)
              return (
                <Button
                  key={name}
                  variant={property === name ? "secondary" : "ghost"}
                  aria-pressed={property === name}
                  onClick={() => {
                    setProperty(name)
                    setPage(1)
                  }}
                  className="shrink-0 justify-between gap-3"
                >
                  <span className="truncate">{name === "All" ? "All properties" : name}</span>
                  <span className="text-muted-foreground tabular-nums">{count}</span>
                </Button>
              )
            })}
          </nav>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
        <Card className="gap-0 divide-y py-0">
          {chats.items.map((chat) => (
            <Link
              key={chat.id}
              href={`/properties/${chat.propertyId}/inbox?chat=${chat.id}`}
              className="flex items-start gap-3 px-4 py-3.5 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
            >
              <ChannelIcon channel={chat.channel} size={20} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold">{chat.guest}</span>
                  <span className="text-xs text-muted-foreground">
                    {CHANNELS[chat.channel].name}, {chat.property}
                  </span>
                </span>
                <span className="mt-1 block text-sm">{chat.text}</span>
              </span>
              <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{chat.waiting}</span>
            </Link>
          ))}
          {chats.items.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">Nobody is waiting here</p>
          )}
          {chats.total > 0 && (
            <TablePagination page={page} total={chats.total} noun="chats" onPageChange={setPage} />
          )}
        </Card>
      </div>
    </Page>
  )
}
