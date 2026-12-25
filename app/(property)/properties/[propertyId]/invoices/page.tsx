import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { InvoicesPage } from "@/features/payments/pages/invoices-page"

export const metadata: Metadata = { title: "Invoices" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/invoices">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <InvoicesPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
