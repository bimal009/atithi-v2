"use client"

import { LinkTabs } from "@/components/shared/link-tabs"

export function AssistantTabs({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}/assistant`
  return (
    <LinkTabs
      items={[
        { label: "Settings", href: base },
        { label: "Knowledge", href: `${base}/knowledge` },
      ]}
    />
  )
}
