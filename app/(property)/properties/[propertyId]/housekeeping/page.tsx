import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { HousekeepingPage } from "@/features/housekeeping/pages/housekeeping-page"

export const metadata: Metadata = { title: "Housekeeping" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/housekeeping">) {
  return (
    <Suspense fallback={<PageSkeleton variant="cards" />}>
      {params.then(({ propertyId }) => (
        <HousekeepingPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
