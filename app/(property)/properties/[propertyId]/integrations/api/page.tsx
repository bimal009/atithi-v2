import type { Metadata } from "next"

import { ApiPage } from "@/features/integrations/pages/api-page"

export const metadata: Metadata = { title: "Developer API" }

export default function Page() {
  return <ApiPage />
}
