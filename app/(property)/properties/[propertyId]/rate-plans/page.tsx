import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { RatePlansPage } from "@/features/rates/pages/rate-plans-page"

export const metadata: Metadata = { title: "Rate plans" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/rate-plans">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <RatePlansPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
