"use client"

import { PageSkeleton } from "@/components/layout/page"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useProperty } from "@/features/properties/client/use-properties"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { useWebsite } from "../client/use-website"
import { WebsiteEditor } from "../components/website-editor"

export function EditorPage() {
  const { propertyId } = usePropertyPath()
  const { data: website } = useWebsite()
  const { data: property } = useProperty(propertyId)
  const { data: roomTypes } = useSampleRoomTypes()

  if (!website || !property || !roomTypes) return <PageSkeleton />

  return (
    <WebsiteEditor
      content={website.content}
      domain={website.domain}
      property={property}
      roomTypes={roomTypes}
    />
  )
}
