"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"

import { useWebsite } from "../client/use-website"
import { BookingEngineForm } from "../components/booking-engine-form"
import { WebsiteTabs } from "../components/website-tabs"

export function BookingEnginePage({ propertyId }: { propertyId: string }) {
  const { data: website } = useWebsite(propertyId)

  if (!website) return <PageSkeleton variant="form" />

  return (
    <Page className="mx-auto max-w-6xl">
      <PageHeader
        title="Booking engine"
        description="Controls what guests see when they book on your own website."
      />
      <WebsiteTabs propertyId={propertyId} />
      <BookingEngineForm propertyId={propertyId} settings={website.bookingEngine} />
    </Page>
  )
}
