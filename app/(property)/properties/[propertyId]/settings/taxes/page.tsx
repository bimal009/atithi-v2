import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { TaxesPage } from "@/features/settings/pages/taxes-page"

export const metadata: Metadata = { title: "Taxes and fees" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/settings/taxes">) {
  return (
    <Suspense fallback={<PageSkeleton variant="settings" />}>
      {params.then(({ propertyId }) => (
        <TaxesPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
