import type { Metadata } from "next"

import { PropertyPage } from "@/features/onboarding/pages/property-page"

export const metadata: Metadata = { title: "Set up: property" }

export default function Page() {
  return <PropertyPage />
}
