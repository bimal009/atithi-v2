import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { InboxPage } from "@/features/inbox/pages/inbox-page"

export const metadata: Metadata = { title: "Inbox" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/inbox">) {
  return (
    <Suspense fallback={<PageSkeleton variant="inbox" />}>
      {params.then(({ propertyId }) => (
        <InboxPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
