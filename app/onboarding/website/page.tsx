import type { Metadata } from "next"

import { WebsitePage } from "@/features/onboarding/pages/website-page"

export const metadata: Metadata = { title: "Set up: website" }

export default function Page() {
  return <WebsitePage />
}
