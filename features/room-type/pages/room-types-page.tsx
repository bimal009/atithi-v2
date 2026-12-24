"use client"

import Image from "next/image"
import Link from "next/link"
import { PlusIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { DescriptionList } from "@/components/shared/description-list"
import { formatNpr } from "@/lib/format"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useRooms } from "@/features/room/client/use-room"

import { useRoomTypes } from "../client/use-room-type"

export function RoomTypesPage() {
  const { base } = usePropertyPath()
  const { data: roomTypes } = useRoomTypes()
  const { data: rooms = [] } = useRooms()

  if (!roomTypes) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Room types"
        description="Prices here are the starting point for every rate plan."
      >
        <Link href={`${base}/room-types/new`} className={buttonVariants()}>
          <PlusIcon />
          Add room type
        </Link>
      </PageHeader>
      <Card className="py-0">
        <ul className="divide-y">
          {roomTypes.map((type) => (
            <li
              key={type.id}
              className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 p-4 md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,2fr)_auto] md:gap-x-6"
            >
              <Image
                src={type.image}
                alt=""
                width={192}
                height={128}
                className="aspect-3/2 w-full rounded-md object-cover"
              />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold">{type.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {type.size} sq m, {type.bed}
                </p>
              </div>
              <DescriptionList
                className="col-span-full row-start-2 grid-cols-2 sm:grid-cols-4 md:col-span-1 md:row-start-auto"
                items={[
                  ["From", formatNpr(type.rate)],
                  ["Sleeps", type.maxGuests],
                  [
                    "Rooms",
                    type.numbers.length
                      ? `${type.numbers.length} (${type.numbers[0]} to ${type.numbers.at(-1)})`
                      : "None yet",
                  ],
                  [
                    "Free tonight",
                    rooms.filter(
                      (room) => room.roomTypeId === type.id && room.status === "Available"
                    ).length,
                  ],
                ]}
              />
              <Link
                href={`${base}/room-types/${type.id}`}
                aria-label={`Edit ${type.name}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Edit
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  )
}
