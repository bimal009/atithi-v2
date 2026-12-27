import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { ReportsPage } from "@/features/reports/pages/reports-page"

export const metadata: Metadata = { title: "Reports" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/reports">) {
  return (
    <Suspense fallback={<PageSkeleton variant="dashboard" />}>
      {params.then(({ propertyId }) => (
        <ReportsPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
