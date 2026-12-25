import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { InviteStaffPage } from "@/features/staff/pages/invite-staff-page"

export const metadata: Metadata = { title: "Invite staff" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/staff/invite">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <InviteStaffPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
