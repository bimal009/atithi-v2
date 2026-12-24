import type { Metadata } from "next"

import { NewReservationPage } from "@/features/reservations/pages/new-reservation-page"

export const metadata: Metadata = { title: "New reservation" }

export default function Page() {
  return <NewReservationPage />
}
