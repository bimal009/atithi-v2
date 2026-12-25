import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { AvailabilityPage } from "@/features/rates/pages/availability-page"

export const metadata: Metadata = { title: "Prices" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/availability">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <AvailabilityPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
