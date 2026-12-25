"use client"

import { PageSkeleton } from "@/components/layout/page"
import { useProperty } from "@/features/properties/client/use-properties"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { useWebsite } from "../client/use-website"
import { WebsiteEditor } from "../components/website-editor"

export function EditorPage({ propertyId }: { propertyId: string }) {
  const { data: website } = useWebsite()
  const { data: property } = useProperty(propertyId)
  const { data: roomTypes } = useSampleRoomTypes()

  if (!website || !property || !roomTypes) return <PageSkeleton />

  return (
    <WebsiteEditor propertyId={propertyId}
      content={website.content}
      domain={website.domain}
      property={property}
      roomTypes={roomTypes}
    />
  )
}
