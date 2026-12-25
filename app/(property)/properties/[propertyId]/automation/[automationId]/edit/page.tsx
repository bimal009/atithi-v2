import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { EditAutomationPage } from "@/features/automation/pages/edit-automation-page"

export const metadata: Metadata = { title: "Edit automation" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/automation/[automationId]/edit">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId, automationId }) => (
        <EditAutomationPage propertyId={propertyId} automationId={automationId} />
      ))}
    </Suspense>
  )
}
