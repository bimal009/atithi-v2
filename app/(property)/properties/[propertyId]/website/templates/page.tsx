import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { TemplatesPage } from "@/features/website/pages/templates-page"

export const metadata: Metadata = { title: "Website templates" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/website/templates">) {
  return (
    <Suspense fallback={<PageSkeleton variant="cards" />}>
      {params.then(({ propertyId }) => (
        <TemplatesPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
