import Image from "next/image"
import Link from "next/link"

import { UserAvatar } from "@/components/shared/user-avatar"
import { CHANNELS, type Channel } from "@/lib/constants"

type Chat = {
  guest: string
  channel: Channel
  text: string
  property: string
  waiting: string
}

export function WaitingList({ chats }: { chats: Chat[] }) {
  if (chats.length === 0) {
    return <p className="text-sm text-muted-foreground">No guests are waiting.</p>
  }

  return (
    <ul className="-mx-2 flex flex-col gap-1">
      {chats.map((chat) => {
        const channel = CHANNELS[chat.channel]
        return (
          <li key={chat.guest}>
            <Link href="/inbox" className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted">
              <div className="relative">
                <UserAvatar name={chat.guest} className="size-10" />
                {channel.icon && (
                  <Image
                    src={channel.icon}
                    alt={channel.name}
                    width={16}
                    height={16}
                    className="absolute -right-1 -bottom-0.5 rounded-full bg-card p-px"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{chat.guest}</p>
                <p className="truncate text-sm text-muted-foreground">{chat.text}</p>
              </div>
              <div className="max-w-36 text-right">
                <p className="text-sm font-medium tabular-nums">{chat.waiting}</p>
                <p className="truncate text-xs text-muted-foreground">{chat.property}</p>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
