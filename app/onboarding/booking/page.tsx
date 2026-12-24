import type { Metadata } from "next"

import { BookingRulesPage } from "@/features/onboarding/pages/booking-rules-page"

export const metadata: Metadata = { title: "Set up: booking rules" }

export default function Page() {
  return <BookingRulesPage />
}
