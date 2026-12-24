"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useAvailability } from "@/features/rates/client/use-rates"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { ReservationForm } from "../components/reservation-form"

export function NewReservationPage() {
  const { base } = usePropertyPath()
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
      <ReservationForm roomTypes={roomTypes} availability={availability} />
    </Page>
  )
}
