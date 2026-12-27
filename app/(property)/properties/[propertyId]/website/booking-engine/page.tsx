import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { BookingEnginePage } from "@/features/website/pages/booking-engine-page"

export const metadata: Metadata = { title: "Booking engine" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/website/booking-engine">) {
  return (
    <Suspense fallback={<PageSkeleton variant="form" />}>
      {params.then(({ propertyId }) => (
        <BookingEnginePage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
