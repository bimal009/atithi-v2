import type { Metadata } from "next"

import { IntegrationPage } from "@/features/integrations/pages/integration-page"

export const metadata: Metadata = { title: "Integration" }

export default function Page() {
  return <IntegrationPage />
}
