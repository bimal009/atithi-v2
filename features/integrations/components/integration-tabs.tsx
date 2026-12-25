"use client"

import { LinkTabs } from "@/components/shared/link-tabs"

export function IntegrationTabs({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  return (
    <LinkTabs
      items={[
        { label: "Apps", href: `${base}/integrations` },
        { label: "API keys", href: `${base}/integrations/api` },
        { label: "Webhooks", href: `${base}/integrations/webhooks` },
      ]}
    />
  )
}
