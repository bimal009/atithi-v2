"use client"

import Link from "next/link"
import { PartyPopperIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"

import { useVenues } from "../client/use-venues"
import { VenueBookingForm } from "../components/venue-booking-form"

export function NewVenueBookingPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const { data: venues } = useVenues(propertyId)

  if (!venues) return <PageSkeleton variant="form" />

  return (
    <Page className="mx-auto max-w-6xl">
      <PageHeader
        back={{ href: `${base}/venues/bookings`, label: "Venue bookings" }}
        title="New venue booking"
        description="Choose the hall, the date and who is booking."
      />
      {venues.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PartyPopperIcon />
            </EmptyMedia>
            <EmptyTitle>Add a venue first</EmptyTitle>
          </EmptyHeader>
          <EmptyContent>
            <Link href={`${base}/venues`} className={buttonVariants()}>
              Go to venues
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <VenueBookingForm propertyId={propertyId} venues={venues} />
      )}
    </Page>
  )
}
