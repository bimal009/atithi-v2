import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { ConnectDomainPage } from "@/features/website/pages/connect-domain-page"

export const metadata: Metadata = { title: "Connect a domain" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/website/domain/connect">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <ConnectDomainPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
