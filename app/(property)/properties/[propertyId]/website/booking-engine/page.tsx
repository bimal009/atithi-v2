import type { Metadata } from "next"

import { BookingEnginePage } from "@/features/website/pages/booking-engine-page"

export const metadata: Metadata = { title: "Booking engine" }

export default function Page() {
  return <BookingEnginePage />
}
