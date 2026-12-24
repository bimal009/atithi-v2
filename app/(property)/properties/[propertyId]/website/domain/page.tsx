import type { Metadata } from "next"

import { DomainPage } from "@/features/website/pages/domain-page"

export const metadata: Metadata = { title: "Domain" }

export default function Page() {
  return <DomainPage />
}
