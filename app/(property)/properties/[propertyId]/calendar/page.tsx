import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { CalendarPage } from "@/features/reservations/pages/calendar-page"

export const metadata: Metadata = { title: "Calendar" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/calendar">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <CalendarPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
