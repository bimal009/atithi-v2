import type { Metadata } from "next"

import { TaxesPage } from "@/features/settings/pages/taxes-page"

export const metadata: Metadata = { title: "Taxes and fees" }

export default function Page() {
  return <TaxesPage />
}
