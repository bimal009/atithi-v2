import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { NewVenueBookingPage } from "@/features/venues/pages/new-venue-booking-page"

export const metadata: Metadata = { title: "New venue booking" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/venues/bookings/new">) {
  return (
    <Suspense fallback={<PageSkeleton variant="form" />}>
      {params.then(({ propertyId }) => (
        <NewVenueBookingPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
