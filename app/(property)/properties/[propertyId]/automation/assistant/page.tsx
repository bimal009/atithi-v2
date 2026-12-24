import type { Metadata } from "next"

import { AssistantPage } from "@/features/automation/pages/assistant-page"

export const metadata: Metadata = { title: "Booking assistant" }

export default function Page() {
  return <AssistantPage />
}
