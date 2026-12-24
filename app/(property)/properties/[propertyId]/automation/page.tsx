import type { Metadata } from "next"

import { AutomationsPage } from "@/features/automation/pages/automations-page"

export const metadata: Metadata = { title: "Automation" }

export default function Page() {
  return <AutomationsPage />
}
