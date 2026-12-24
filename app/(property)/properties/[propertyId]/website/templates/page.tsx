import type { Metadata } from "next"

import { TemplatesPage } from "@/features/website/pages/templates-page"

export const metadata: Metadata = { title: "Website templates" }

export default function Page() {
  return <TemplatesPage />
}
