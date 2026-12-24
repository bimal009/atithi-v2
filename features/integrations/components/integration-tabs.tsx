"use client"

import { LinkTabs } from "@/components/shared/link-tabs"
import { usePropertyPath } from "@/hooks/use-property-path"

export function IntegrationTabs() {
  const { base } = usePropertyPath()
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
