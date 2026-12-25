import type { Metadata } from "next"

import { VenueBookingsPage } from "@/features/venues/pages/venue-bookings-page"

export const metadata: Metadata = { title: "Venue bookings" }

export default function Page() {
  return <VenueBookingsPage />
}
