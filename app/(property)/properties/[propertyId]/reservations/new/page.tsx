import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { NewReservationPage } from "@/features/reservations/pages/new-reservation-page"

export const metadata: Metadata = { title: "New reservation" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/reservations/new">) {
  return (
    <Suspense fallback={<PageSkeleton variant="form" />}>
      {params.then(({ propertyId }) => (
        <NewReservationPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
