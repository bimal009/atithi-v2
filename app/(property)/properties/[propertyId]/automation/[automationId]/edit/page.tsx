import type { Metadata } from "next"

import { EditAutomationPage } from "@/features/automation/pages/edit-automation-page"

export const metadata: Metadata = { title: "Edit automation" }

export default function Page() {
  return <EditAutomationPage />
}
