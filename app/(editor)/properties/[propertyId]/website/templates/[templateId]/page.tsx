import type { Metadata } from "next"

import { TemplatePreviewPage } from "@/features/website/pages/template-preview-page"

export const metadata: Metadata = { title: "Template preview" }

export default function Page() {
  return <TemplatePreviewPage />
}
