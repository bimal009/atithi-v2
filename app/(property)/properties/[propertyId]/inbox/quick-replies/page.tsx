import type { Metadata } from "next"

import { QuickRepliesPage } from "@/features/inbox/pages/quick-replies-page"

export const metadata: Metadata = { title: "Quick replies" }

export default function Page() {
  return <QuickRepliesPage />
}
