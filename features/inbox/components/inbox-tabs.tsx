"use client"

import { LinkTabs } from "@/components/shared/link-tabs"

export function InboxTabs({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  return (
    <LinkTabs
      items={[
        { label: "Conversations", href: `${base}/inbox` },
        { label: "Templates", href: `${base}/inbox/templates` },
        { label: "Quick replies", href: `${base}/inbox/quick-replies` },
      ]}
    />
  )
}
