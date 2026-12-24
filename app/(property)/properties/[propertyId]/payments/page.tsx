import type { Metadata } from "next"

import { PaymentsPage } from "@/features/payments/pages/payments-page"

export const metadata: Metadata = { title: "Payments" }

export default function Page() {
  return <PaymentsPage />
}
