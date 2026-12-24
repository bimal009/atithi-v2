import type { Metadata } from "next"

import { PoliciesPage } from "@/features/settings/pages/policies-page"

export const metadata: Metadata = { title: "Booking policies" }

export default function Page() {
  return <PoliciesPage />
}
