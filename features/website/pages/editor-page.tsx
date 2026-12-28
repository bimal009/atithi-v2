"use client"

import { PageSkeleton } from "@/components/layout/page"
import { useProperty } from "@/features/properties/client/use-properties"

import { useWebsite } from "../client/use-website"
import { WebsiteEditor } from "../components/website-editor"

export function EditorPage({ propertyId }: { propertyId: string }) {
  const { data: website } = useWebsite(propertyId)
  const { data: property } = useProperty(propertyId)

  if (!website || !property) return <PageSkeleton />

  return (
    <WebsiteEditor
      propertyId={propertyId}
      content={website.content}
      template={website.template}
      property={property}
      images={website.images}
    />
  )
}
