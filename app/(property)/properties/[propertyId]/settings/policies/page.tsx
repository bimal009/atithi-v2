import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { PoliciesPage } from "@/features/settings/pages/policies-page"

export const metadata: Metadata = { title: "Booking policies" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/settings/policies">) {
  return (
    <Suspense fallback={<PageSkeleton variant="settings" />}>
      {params.then(({ propertyId }) => (
        <PoliciesPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
