"use client"

import Link from "next/link"
import { MessageCircleIcon } from "lucide-react"

import { SectionCard } from "@/components/shared/section-card"
import { WaitingList } from "@/features/portfolio/components/waiting-list"
import { useMe } from "@/features/member/client/use-member"
import { canView } from "@/features/member/permissions"

import { useWaitingChats } from "../client/use-inbox"

type Props = { property?: { id: string; name: string }; limit: number }

export function WaitingChats(props: Props) {
  const { data: me } = useMe()

  return me && canView(me, "inbox", props.property?.id) ? <Chats {...props} /> : null
}

function Chats({ property, limit }: Props) {
  const { data: chats } = useWaitingChats({ property: property?.name, order: "oldest", limit: String(limit) })

  return (
    <SectionCard
      icon={MessageCircleIcon}
      title="Waiting for a reply"
      action={
        <Link
          href={property ? `/properties/${property.id}/inbox` : "/inbox"}
          className="text-sm font-medium text-primary hover:underline"
        >
          {chats?.total ? `Open all ${chats.total}` : "Open inbox"}
        </Link>
      }
    >
      <WaitingList chats={chats?.items ?? []} />
    </SectionCard>
  )
}
