"use client"

import Link from "next/link"
import { PencilIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { BarList } from "@/components/shared/charts"
import { PriceLines } from "@/components/shared/description-list"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useProperty } from "@/features/properties/client/use-properties"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { websiteTemplates } from "../api/website"
import { useWebsite } from "../client/use-website"
import { BrowserFrame } from "../components/browser-frame"
import { PublishDialog } from "../components/publish-dialog"
import { SitePreview } from "../components/site-preview"
import { WebsiteTabs } from "../components/website-tabs"

export function WebsitePage() {
  const { propertyId, base } = usePropertyPath()
  const { data: website } = useWebsite()
  const { data: property } = useProperty(propertyId)
  const { data: roomTypes } = useSampleRoomTypes()

  if (!website || !property || !roomTypes) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title={
          <>
            Website
            <StatusBadge status="Live" />
          </>
        }
        description={`${website.domain}, last published ${website.lastPublished}.`}
      >
        <Link href={`${base}/website/editor`} className={buttonVariants()}>
          <PencilIcon />
          Edit website
        </Link>
      </PageHeader>
      <WebsiteTabs />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <BrowserFrame url={website.domain}>
          <SitePreview content={website.content} property={property} roomTypes={roomTypes} />
        </BrowserFrame>
        <div className="flex flex-col gap-5">
          <SectionCard title={`${website.changes.length} changes not published`}>
            <div className="flex flex-col items-start gap-4">
              {website.changes.length > 0 ? (
                <ul className="list-disc pl-5">
                  {website.changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">Guests see the latest version.</p>
              )}
              <PublishDialog />
            </div>
          </SectionCard>
          <SectionCard title="Last 30 days" description="6,214 visitors">
            <BarList items={website.visits} />
          </SectionCard>
          <SectionCard title="Setup">
            <PriceLines
              items={[
                [
                  "Template",
                  websiteTemplates.find((template) => template.id === website.template)?.name,
                ],
                ["Domain", "Connected"],
                ["Payments", "Taken at the property"],
              ]}
            />
          </SectionCard>
        </div>
      </div>
    </Page>
  )
}
