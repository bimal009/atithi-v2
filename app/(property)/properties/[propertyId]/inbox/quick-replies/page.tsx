import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { QuickRepliesPage } from "@/features/inbox/pages/quick-replies-page"

export const metadata: Metadata = { title: "Quick replies" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/inbox/quick-replies">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <QuickRepliesPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
