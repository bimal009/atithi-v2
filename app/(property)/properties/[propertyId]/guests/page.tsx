import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { GuestsPage } from "@/features/guests/pages/guests-page"

export const metadata: Metadata = { title: "Guests" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/guests">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <GuestsPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
