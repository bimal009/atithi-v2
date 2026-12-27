import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { RoomsPage } from "@/features/room/pages/rooms-page"

export const metadata: Metadata = { title: "Rooms" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/rooms">) {
  return (
    <Suspense fallback={<PageSkeleton variant="cards" />}>
      {params.then(({ propertyId }) => (
        <RoomsPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
