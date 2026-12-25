import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { TemplatesPage } from "@/features/inbox/pages/templates-page"

export const metadata: Metadata = { title: "Message templates" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/inbox/templates">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <TemplatesPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
