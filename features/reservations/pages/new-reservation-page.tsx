"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { useAvailability } from "@/features/rates/client/use-rates"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { ReservationForm } from "../components/reservation-form"

export function NewReservationPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const { data: roomTypes } = useSampleRoomTypes()
  const { data: availability } = useAvailability()

  if (!roomTypes || !availability) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/reservations`, label: "Reservations" }}
        title="New reservation"
        description="For phone calls, walk-ins and message enquiries."
      />
      <ReservationForm propertyId={propertyId} roomTypes={roomTypes} availability={availability} />
    </Page>
  )
}
