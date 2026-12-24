"use client"

import { notFound, useParams } from "next/navigation"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useRoomType } from "../client/use-room-type"
import { RoomTypeForm } from "../components/room-type-form"

export function RoomTypePage() {
  const { base } = usePropertyPath()
  const { roomTypeId } = useParams<{ roomTypeId: string }>()
  const { data: roomType } = useRoomType(roomTypeId)

  if (roomType === undefined) return <PageSkeleton />
  if (roomType === null) notFound()

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/room-types`, label: "Room types" }}
        title={roomType.name}
        description={`Used by ${roomType.numbers.length} rooms. Name changes show on your website.`}
      />
      <RoomTypeForm roomType={roomType} />
    </Page>
  )
}
