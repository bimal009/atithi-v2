import type { Metadata } from "next"

import { OverviewPage } from "@/features/portfolio/pages/overview-page"

export const metadata: Metadata = { title: "Overview" }

export default function Page() {
  return <OverviewPage />
}
