import type { Metadata } from "next"

import { PortfolioReservationsPage } from "@/features/reservations/pages/portfolio-reservations-page"

export const metadata: Metadata = { title: "Reservations" }

export default function Page() {
  return <PortfolioReservationsPage />
}
