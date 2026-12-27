"use client"

import { PageSkeleton } from "@/components/layout/page"
import { useProperty } from "@/features/properties/client/use-properties"
import { useRoomTypes } from "@/features/room-type/client/use-room-type"

import { useWebsite } from "../client/use-website"
import { WebsiteEditor } from "../components/website-editor"

export function EditorPage({ propertyId }: { propertyId: string }) {
  const { data: website } = useWebsite(propertyId)
  const { data: property } = useProperty(propertyId)
  const { data: roomTypes } = useRoomTypes(propertyId)

  if (!website || !property || !roomTypes) return <PageSkeleton />

  return (
    <WebsiteEditor propertyId={propertyId}
      content={website.content}
      domain="yourhotel.com"
      property={property}
      roomTypes={roomTypes}
    />
  )
}
