import type { Metadata } from "next"

import { HousekeepingPage } from "@/features/housekeeping/pages/housekeeping-page"

export const metadata: Metadata = { title: "Housekeeping" }

export default function Page() {
  return <HousekeepingPage />
}
