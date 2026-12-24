import type { Metadata } from "next"

import { OrganizationPage } from "@/features/onboarding/pages/organization-page"

export const metadata: Metadata = { title: "Set up your business" }

export default function Page() {
  return <OrganizationPage />
}
