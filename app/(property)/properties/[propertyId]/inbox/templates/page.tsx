import type { Metadata } from "next"

import { TemplatesPage } from "@/features/inbox/pages/templates-page"

export const metadata: Metadata = { title: "Message templates" }

export default function Page() {
  return <TemplatesPage />
}
