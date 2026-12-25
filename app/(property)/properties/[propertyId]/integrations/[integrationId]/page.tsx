import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { IntegrationPage } from "@/features/integrations/pages/integration-page"

export const metadata: Metadata = { title: "Integration" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/integrations/[integrationId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId, integrationId }) => (
        <IntegrationPage propertyId={propertyId} integrationId={integrationId} />
      ))}
    </Suspense>
  )
}
