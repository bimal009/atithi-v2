"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"

import { useWebsite } from "../client/use-website"
import { SeoForm } from "../components/seo-form"
import { WebsiteTabs } from "../components/website-tabs"

export function SeoPage({ propertyId }: { propertyId: string }) {
  const { data: website } = useWebsite(propertyId)

  if (!website) return <PageSkeleton variant="form" />

  return (
    <Page className="mx-auto max-w-6xl">
      <PageHeader
        title="Search and sharing"
        description="How your site looks in search results and when someone shares the link."
      />
      <WebsiteTabs propertyId={propertyId} />
      <SeoForm propertyId={propertyId} seo={website.seo} domain="yourhotel.com" />
    </Page>
  )
}
