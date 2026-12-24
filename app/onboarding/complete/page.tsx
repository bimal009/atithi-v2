import type { Metadata } from "next"

import { CompletePage } from "@/features/onboarding/pages/complete-page"

export const metadata: Metadata = { title: "Setup complete" }

export default function Page() {
  return <CompletePage />
}
