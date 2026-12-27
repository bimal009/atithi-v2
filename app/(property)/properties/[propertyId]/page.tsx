import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { DashboardPage } from "@/features/dashboard/pages/dashboard-page"

export const metadata: Metadata = { title: "Property overview" }

export default function Page({ params }: PageProps<"/properties/[propertyId]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="dashboard" />}>
      {params.then(({ propertyId }) => (
        <DashboardPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
