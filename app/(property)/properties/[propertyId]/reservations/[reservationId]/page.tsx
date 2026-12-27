import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { ReservationPage } from "@/features/reservations/pages/reservation-page"

export const metadata: Metadata = { title: "Reservation" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/reservations/[reservationId]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="detail" />}>
      {params.then(({ propertyId, reservationId }) => (
        <ReservationPage propertyId={propertyId} reservationId={reservationId} />
      ))}
    </Suspense>
  )
}
