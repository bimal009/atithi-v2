import type { Metadata } from "next"

import { NewVenueBookingPage } from "@/features/venues/pages/new-venue-booking-page"

export const metadata: Metadata = { title: "New venue booking" }

export default function Page() {
  return <NewVenueBookingPage />
}
