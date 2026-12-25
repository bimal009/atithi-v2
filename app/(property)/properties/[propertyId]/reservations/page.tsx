import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { ReservationsPage } from "@/features/reservations/pages/reservations-page"

export const metadata: Metadata = { title: "Reservations" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/reservations">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <ReservationsPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
