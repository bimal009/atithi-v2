"use client"

import { Page, PageHeader } from "@/components/layout/page"
import { LinkTabs } from "@/components/shared/link-tabs"

export function SettingsShell({
  propertyId,
  title,
  description,
  children,
}: {
  propertyId: string
  title: string
  description: string
  children: React.ReactNode
}) {
  const base = `/properties/${propertyId}`

  return (
    <Page className="mx-auto max-w-5xl">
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
