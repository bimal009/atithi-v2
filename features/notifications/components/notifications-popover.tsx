"use client"

import { useState } from "react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import {
  BanknoteIcon,
  BellIcon,
  CalendarPlusIcon,
  MessageSquareIcon,
  PartyPopperIcon,
  WrenchIcon,
} from "lucide-react"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TablePagination } from "@/components/shared/table-pagination"

import { useMarkAllRead, useNotifications } from "../client/use-notifications"

const ICONS = {
  booking: CalendarPlusIcon,
  venue: PartyPopperIcon,
  payment: BanknoteIcon,
  maintenance: WrenchIcon,
  message: MessageSquareIcon,
}

export function NotificationsPopover() {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<"all" | "unread">("all")
  const [page, setPage] = useState(1)
  const { data, isError } = useNotifications({ tab, page: String(page) })
  const markAllRead = useMarkAllRead()

  const items = data?.items ?? []
  const unread = data?.counts.unread ?? 0

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="relative"
            aria-label={`Notifications, ${unread} unread`}
          />
        }
      >
        <BellIcon />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-card" />
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 max-w-[calc(100vw-2rem)] gap-0 p-0">
        <div className="flex items-center justify-between px-4 pt-3">
          <PopoverTitle className="text-base font-semibold">
            Notifications
          </PopoverTitle>
          <Button
            variant="link"
            size="sm"
            className="px-0"
            disabled={unread === 0 || markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
          >
            Mark all as read
          </Button>
        </div>
        <Tabs value={tab} onValueChange={(value) => {
            setTab(value)
            setPage(1)
          }} className="border-b px-4 pb-1">
          <TabsList variant="line">
            <TabsTrigger value="all">All {data?.counts.all ?? 0}</TabsTrigger>
            <TabsTrigger value="unread">Unread {unread}</TabsTrigger>
          </TabsList>
        </Tabs>
        <ScrollArea className="flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0 max-h-96">
          <ul className="divide-y">
            {items.map((item) => {
              const Icon = ICONS[item.kind]
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex gap-3 px-4 py-3 hover:bg-muted"
                  >
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{item.title}</span>
                      <span className="line-clamp-2 text-xs break-words text-muted-foreground">
                        {item.description}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                      </span>
                    </span>
                    {!item.readAt && (
                      <span className="mt-1.5 size-2 rounded-full bg-primary">
                        <span className="sr-only">Unread</span>
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
            {items.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-muted-foreground">
                {isError ? "Notifications could not be loaded." : "Nothing new. You are up to date."}
              </li>
            )}
          </ul>
        </ScrollArea>
        {data && data.total > 0 && (
          <TablePagination page={page} total={data.total} noun="notifications" onPageChange={setPage} />
        )}
      </PopoverContent>
    </Popover>
  )
}
