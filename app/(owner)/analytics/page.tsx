import type { Metadata } from "next"

import { AnalyticsPage } from "@/features/portfolio/pages/analytics-page"

export const metadata: Metadata = { title: "Analytics" }

export default function Page() {
  return <AnalyticsPage />
}
