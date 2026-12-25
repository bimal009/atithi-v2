import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { VenueBookingsPage } from "@/features/venues/pages/venue-bookings-page"

export const metadata: Metadata = { title: "Venue bookings" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/venues/bookings">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <VenueBookingsPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
