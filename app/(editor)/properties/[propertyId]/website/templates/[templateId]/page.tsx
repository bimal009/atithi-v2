import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { TemplatePreviewPage } from "@/features/website/pages/template-preview-page"

export const metadata: Metadata = { title: "Template preview" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/website/templates/[templateId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId, templateId }) => (
        <TemplatePreviewPage propertyId={propertyId} templateId={templateId} />
      ))}
    </Suspense>
  )
}
