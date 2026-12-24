"use client"

import { useState } from "react"
import Link from "next/link"
import {
  BanknoteIcon,
  BellIcon,
  CalendarPlusIcon,
  MessageCircleIcon,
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

import { useMarkAllRead, useNotifications } from "../client/use-notifications"

const ICONS = {
  booking: CalendarPlusIcon,
  message: MessageCircleIcon,
  payment: BanknoteIcon,
  maintenance: WrenchIcon,
}

export function NotificationsPopover() {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState("all")
  const { data: notifications = [] } = useNotifications()
  const markAllRead = useMarkAllRead()

  const unread = notifications.filter((item) => item.unread)
  const items = tab === "unread" ? unread : notifications

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="relative"
            aria-label={`Notifications, ${unread.length} unread`}
          />
        }
      >
        <BellIcon />
        {unread.length > 0 && (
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
            disabled={unread.length === 0}
            onClick={() => markAllRead.mutate()}
          >
            Mark all as read
          </Button>
        </div>
        <Tabs value={tab} onValueChange={setTab} className="border-b px-4 pb-1">
          <TabsList variant="line">
            <TabsTrigger value="all">All {notifications.length}</TabsTrigger>
            <TabsTrigger value="unread">Unread {unread.length}</TabsTrigger>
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
                      <span className="block text-xs text-muted-foreground">
                        {item.description}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {item.time}
                      </span>
                    </span>
                    {item.unread && (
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
                Nothing new. You are up to date.
              </li>
            )}
          </ul>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
