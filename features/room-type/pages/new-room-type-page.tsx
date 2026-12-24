"use client"

import { Page, PageHeader } from "@/components/layout/page"
import { usePropertyPath } from "@/hooks/use-property-path"

import { RoomTypeForm } from "../components/room-type-form"

export function NewRoomTypePage() {
  const { base } = usePropertyPath()

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/room-types`, label: "Room types" }}
        title="Add room type"
        description="Create the type first, then add the room numbers that belong to it."
      />
      <RoomTypeForm />
    </Page>
  )
}
