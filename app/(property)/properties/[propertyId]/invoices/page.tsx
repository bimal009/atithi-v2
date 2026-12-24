import type { Metadata } from "next"

import { InvoicesPage } from "@/features/payments/pages/invoices-page"

export const metadata: Metadata = { title: "Invoices" }

export default function Page() {
  return <InvoicesPage />
}
