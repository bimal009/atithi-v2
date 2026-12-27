import type { Metadata } from "next"

import { LegalPage } from "@/features/legal/components/legal-page"
import { PRIVACY } from "@/features/legal/content"

export const metadata: Metadata = { title: "Privacy policy" }

export default function Page() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="This policy explains what Hi Atithi collects, why, and what you can do about it."
      sections={PRIVACY}
    />
  )
}
