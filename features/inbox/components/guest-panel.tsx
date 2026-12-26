"use client"

import Link from "next/link"

import { ScrollArea } from "@/components/ui/scroll-area"
import { buttonVariants } from "@/components/ui/button"
import { DescriptionList } from "@/components/shared/description-list"
import { UserAvatar } from "@/components/shared/user-avatar"
import { CHANNELS } from "@/lib/constants"

import type { Conversation } from "../schema"

export function GuestPanel({ propertyId, conversation }: { propertyId: string; conversation: Conversation }) {
  return (
    <aside className="hidden w-72 shrink-0 flex-col border-l xl:flex">
      <ScrollArea className="flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0">
        <div className="flex flex-col divide-y">
          <div className="flex flex-col gap-4 p-4">
            <div className="flex items-center gap-3">
              <UserAvatar name={conversation.guest} className="size-11" />
              <div>
                <p className="font-semibold">{conversation.guest}</p>
                <p className="text-xs text-muted-foreground">{conversation.tag}</p>
              </div>
            </div>
            <DescriptionList items={[["Channel", CHANNELS[conversation.channel].name]]} />
          </div>
          <div className="p-4">
            <Link href={`/properties/${propertyId}/reservations/new`} className={buttonVariants({ size: "sm" })}>
              Create reservation
            </Link>
          </div>
        </div>
      </ScrollArea>
    </aside>
  )
}
