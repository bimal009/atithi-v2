import type { Metadata } from "next"

import { VenuesPage } from "@/features/venues/pages/venues-page"

export const metadata: Metadata = { title: "Venues" }

export default function Page() {
  return <VenuesPage />
}
