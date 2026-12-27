import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { IntegrationsPage } from "@/features/integrations/pages/integrations-page"

export const metadata: Metadata = { title: "Integrations" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/integrations">) {
  return (
    <Suspense fallback={<PageSkeleton variant="cards" />}>
      {params.then(({ propertyId }) => (
        <IntegrationsPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
