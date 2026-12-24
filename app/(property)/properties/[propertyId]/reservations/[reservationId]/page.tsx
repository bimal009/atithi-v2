import type { Metadata } from "next"

import { ReservationPage } from "@/features/reservations/pages/reservation-page"

export const metadata: Metadata = { title: "Reservation" }

export default function Page() {
  return <ReservationPage />
}
