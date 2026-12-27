"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { useRatePlans } from "@/features/rates/client/use-rates"

import { ReservationForm } from "../components/reservation-form"

export function NewReservationPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const { data: ratePlans } = useRatePlans(propertyId)

  if (!ratePlans) return <PageSkeleton variant="form" />

  return (
    <Page className="mx-auto max-w-6xl">
      <PageHeader
        back={{ href: `${base}/reservations`, label: "Reservations" }}
        title="New reservation"
        description="For phone calls, walk-ins and message enquiries."
      />
      <ReservationForm propertyId={propertyId} ratePlans={ratePlans} />
    </Page>
  )
}
