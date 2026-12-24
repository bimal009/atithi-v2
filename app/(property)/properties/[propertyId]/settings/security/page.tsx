import type { Metadata } from "next"

import { SecurityPage } from "@/features/settings/pages/security-page"

export const metadata: Metadata = { title: "Property security" }

export default function Page() {
  return <SecurityPage />
}
