import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { NotificationsPage } from "@/features/settings/pages/notifications-page"

export const metadata: Metadata = { title: "Notifications" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/settings/notifications">) {
  return (
    <Suspense fallback={<PageSkeleton variant="settings" />}>
      {params.then(({ propertyId }) => (
        <NotificationsPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
