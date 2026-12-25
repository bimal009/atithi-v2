import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { AssistantPage } from "@/features/automation/pages/assistant-page"

export const metadata: Metadata = { title: "Booking assistant" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/automation/assistant">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <AssistantPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
