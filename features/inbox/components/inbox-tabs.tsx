"use client"

import { LinkTabs } from "@/components/shared/link-tabs"
import { usePropertyPath } from "@/hooks/use-property-path"

export function InboxTabs() {
  const { base } = usePropertyPath()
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
