import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { StaffPage } from "@/features/staff/pages/staff-page"

export const metadata: Metadata = { title: "Staff" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/staff">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <StaffPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
