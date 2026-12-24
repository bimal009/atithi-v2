"use client"

import { Page, PageHeader } from "@/components/layout/page"
import { LinkTabs } from "@/components/shared/link-tabs"
import { usePropertyPath } from "@/hooks/use-property-path"

export function SettingsShell({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  const { base } = usePropertyPath()

  return (
    <Page>
      <PageHeader title={title} description={description} />
      <LinkTabs
        items={[
          { label: "General", href: `${base}/settings` },
          { label: "Booking policies", href: `${base}/settings/policies` },
          { label: "Taxes and fees", href: `${base}/settings/taxes` },
          { label: "Notifications", href: `${base}/settings/notifications` },
          { label: "Security", href: `${base}/settings/security` },
        ]}
      />
      <div>{children}</div>
    </Page>
  )
}
