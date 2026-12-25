import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { DomainPage } from "@/features/website/pages/domain-page"

export const metadata: Metadata = { title: "Domain" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/website/domain">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <DomainPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
