import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { WebhooksPage } from "@/features/integrations/pages/webhooks-page"

export const metadata: Metadata = { title: "Webhooks" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/integrations/webhooks">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <WebhooksPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
