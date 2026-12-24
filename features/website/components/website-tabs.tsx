"use client"

import { LinkTabs } from "@/components/shared/link-tabs"
import { usePropertyPath } from "@/hooks/use-property-path"

export function WebsiteTabs() {
  const { base } = usePropertyPath()
  return (
    <LinkTabs
      items={[
        { label: "Overview", href: `${base}/website` },
        { label: "Templates", href: `${base}/website/templates` },
        { label: "Gallery", href: `${base}/website/gallery` },
        { label: "Domain", href: `${base}/website/domain` },
        { label: "Booking engine", href: `${base}/website/booking-engine` },
        { label: "SEO", href: `${base}/website/seo` },
      ]}
    />
  )
}
