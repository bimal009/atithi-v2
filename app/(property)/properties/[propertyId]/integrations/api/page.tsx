import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { ApiPage } from "@/features/integrations/pages/api-page"

export const metadata: Metadata = { title: "Developer API" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/integrations/api">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <ApiPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
