import type { Metadata } from "next"

import { PortfolioInboxPage } from "@/features/inbox/pages/portfolio-inbox-page"

export const metadata: Metadata = { title: "Inbox" }

export default function Page() {
  return <PortfolioInboxPage />
}
