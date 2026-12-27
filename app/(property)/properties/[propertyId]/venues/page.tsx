import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { VenuesPage } from "@/features/venues/pages/venues-page"

export const metadata: Metadata = { title: "Venues" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/venues">) {
  return (
    <Suspense fallback={<PageSkeleton variant="cards" />}>
      {params.then(({ propertyId }) => (
        <VenuesPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
