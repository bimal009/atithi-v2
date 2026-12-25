import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { RoomTypesPage } from "@/features/room-type/pages/room-types-page"

export const metadata: Metadata = { title: "Room types" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/room-types">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <RoomTypesPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
