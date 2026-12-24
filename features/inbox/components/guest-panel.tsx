"use client"

import Link from "next/link"

import { ScrollArea } from "@/components/ui/scroll-area"
import { buttonVariants } from "@/components/ui/button"
import { PriceLines, DescriptionList } from "@/components/shared/description-list"
import { StatusBadge } from "@/components/shared/status-badge"
import { UserAvatar } from "@/components/shared/user-avatar"
import { formatDate, formatNpr } from "@/lib/format"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useReservation } from "@/features/reservations/client/use-reservations"

import type { Conversation } from "../schema"

export function GuestPanel({ conversation }: { conversation: Conversation }) {
  const { base } = usePropertyPath()
  const { data: reservation } = useReservation(conversation.reservationId ?? "")

  return (
    <aside className="hidden w-72 shrink-0 flex-col border-l bg-card xl:flex">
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
            <DescriptionList items={[["Mobile", conversation.phone]]} />
          </div>
          {reservation ? (
            <div className="flex flex-col gap-3 p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Booking</h2>
                <StatusBadge status={reservation.status} />
              </div>
              <PriceLines
                items={[
                  ["Dates", `${formatDate(reservation.checkIn)} to ${formatDate(reservation.checkOut)}`],
                  ["Room", reservation.room ?? "Not assigned"],
                  ["Type", reservation.roomType],
                  ["Total", formatNpr(reservation.total)],
                ]}
              />
              <Link
                href={`${base}/reservations/${reservation.id}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Open booking
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3 p-4">
              <p className="text-sm text-muted-foreground">No booking yet.</p>
              <Link href={`${base}/reservations/new`} className={buttonVariants({ size: "sm" })}>
                Create reservation
              </Link>
            </div>
          )}
        </div>
      </ScrollArea>
    </aside>
  )
}
