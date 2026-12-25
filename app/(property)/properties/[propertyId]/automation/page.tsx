import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { AutomationsPage } from "@/features/automation/pages/automations-page"

export const metadata: Metadata = { title: "Automation" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/automation">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <AutomationsPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
