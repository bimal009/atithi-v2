"use client"

import Link from "next/link"
import { PencilIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { PriceLines } from "@/components/shared/description-list"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { useProperty } from "@/features/properties/client/use-properties"
import { useRoomTypes } from "@/features/room-type/client/use-room-type"
import { formatDate } from "@/lib/format"

import { websiteTemplates } from "../api/website"
import { useWebsite } from "../client/use-website"
import { BrowserFrame } from "../components/browser-frame"
import { PublishDialog } from "../components/publish-dialog"
import { SitePreview } from "../components/site-preview"
import { WebsiteTabs } from "../components/website-tabs"

export function WebsitePage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const { data: website } = useWebsite(propertyId)
  const { data: property } = useProperty(propertyId)
  const { data: roomTypes } = useRoomTypes(propertyId)

  if (!website || !property || !roomTypes) return <PageSkeleton variant="cards" />

  return (
    <Page>
      <PageHeader
        title={
          <>
            Website
            <StatusBadge status={website.publishedAt ? "Live" : "Draft"} />
          </>
        }
        description={website.publishedAt ? `Last published ${formatDate(website.publishedAt, "d MMMM")}.` : "Not published yet."}
      >
        <Link href={`${base}/website/editor`} className={buttonVariants()}>
          <PencilIcon />
          Edit website
        </Link>
      </PageHeader>
      <WebsiteTabs propertyId={propertyId} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <BrowserFrame url={property.name}>
          <SitePreview content={website.content} property={property} roomTypes={roomTypes} />
        </BrowserFrame>
        <div className="flex flex-col gap-5">
          <SectionCard title={website.unpublished ? "Changes not published" : "Up to date"}>
            <div className="flex flex-col items-start gap-4">
              <p className="text-muted-foreground">
                The public website address is not available yet. This preview shows what guests will see.
              </p>
              <PublishDialog propertyId={propertyId} />
            </div>
          </SectionCard>
          <SectionCard title="Setup">
            <PriceLines
              items={[
                [
                  "Template",
                  websiteTemplates.find((template) => template.id === website.template)?.name,
                ],
                ["Domain", "Not connected"],
                ["Payments", "Taken at the property"],
              ]}
            />
          </SectionCard>
        </div>
      </div>
    </Page>
  )
}
