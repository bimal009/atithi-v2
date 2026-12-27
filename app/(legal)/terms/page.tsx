import type { Metadata } from "next"

import { LegalPage } from "@/features/legal/components/legal-page"
import { TERMS } from "@/features/legal/content"

export const metadata: Metadata = { title: "Terms of service" }

export default function Page() {
  return (
    <LegalPage
      title="Terms of service"
      intro="These are the rules for using Hi Atithi. Please read them before you open an account."
      sections={TERMS}
    />
  )
}
