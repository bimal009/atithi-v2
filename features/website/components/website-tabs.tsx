"use client"

import { LinkTabs } from "@/components/shared/link-tabs"

export function WebsiteTabs({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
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
