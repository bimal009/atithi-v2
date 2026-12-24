import type { Metadata } from "next"

import { DashboardPage } from "@/features/dashboard/pages/dashboard-page"

export const metadata: Metadata = { title: "Property overview" }

export default function Page() {
  return <DashboardPage />
}
