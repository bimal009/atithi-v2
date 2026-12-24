import type { Metadata } from "next"

import { BillingPage } from "@/features/organization/pages/billing-page"

export const metadata: Metadata = { title: "Billing" }

export default function Page() {
  return <BillingPage />
}
