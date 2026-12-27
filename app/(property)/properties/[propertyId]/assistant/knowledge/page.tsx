import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { KnowledgePage } from "@/features/assistant/pages/knowledge-page"

export const metadata: Metadata = { title: "Knowledge" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/assistant/knowledge">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <KnowledgePage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
