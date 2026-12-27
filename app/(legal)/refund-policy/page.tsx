import type { Metadata } from "next"

import { LegalPage } from "@/features/legal/components/legal-page"
import { REFUND } from "@/features/legal/content"

export const metadata: Metadata = { title: "Refund policy" }

export default function Page() {
  return (
    <LegalPage
      title="Refund policy"
      intro="This policy is about what a hotel pays us for Hi Atithi."
      sections={REFUND}
    />
  )
}
