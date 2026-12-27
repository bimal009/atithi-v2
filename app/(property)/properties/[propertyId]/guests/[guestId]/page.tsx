import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { GuestPage } from "@/features/guests/pages/guest-page"

export const metadata: Metadata = { title: "Guest" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/guests/[guestId]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="detail" />}>
      {params.then(({ propertyId, guestId }) => (
        <GuestPage propertyId={propertyId} guestId={guestId} />
      ))}
    </Suspense>
  )
}
