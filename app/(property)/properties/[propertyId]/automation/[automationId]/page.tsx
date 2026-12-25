import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { AutomationPage } from "@/features/automation/pages/automation-page"

export const metadata: Metadata = { title: "Automation" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/automation/[automationId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId, automationId }) => (
        <AutomationPage propertyId={propertyId} automationId={automationId} />
      ))}
    </Suspense>
  )
}
