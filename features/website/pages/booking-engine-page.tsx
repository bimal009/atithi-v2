"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"

import { useWebsite } from "../client/use-website"
import { BookingEngineForm } from "../components/booking-engine-form"
import { WebsiteTabs } from "../components/website-tabs"

export function BookingEnginePage({ propertyId }: { propertyId: string }) {
  const { data: website } = useWebsite()

  if (!website) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Booking engine"
        description="Controls what guests see when they book on your own website."
      />
      <WebsiteTabs propertyId={propertyId} />
      <BookingEngineForm settings={website.bookingEngine} />
    </Page>
  )
}
