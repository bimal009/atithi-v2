import type { Metadata } from "next"

import { PortfolioCalendarPage } from "@/features/portfolio/pages/portfolio-calendar-page"

export const metadata: Metadata = { title: "Calendar" }

export default function Page() {
  return <PortfolioCalendarPage />
}
