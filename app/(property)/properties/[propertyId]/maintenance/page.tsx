import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { MaintenancePage } from "@/features/maintenance/pages/maintenance-page"

export const metadata: Metadata = { title: "Maintenance" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/maintenance">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <MaintenancePage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
