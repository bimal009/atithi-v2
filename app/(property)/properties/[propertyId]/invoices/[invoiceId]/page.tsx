import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { InvoicePage } from "@/features/payments/pages/invoice-page"

export const metadata: Metadata = { title: "Invoice" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/invoices/[invoiceId]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="document" />}>
      {params.then(({ propertyId, invoiceId }) => (
        <InvoicePage propertyId={propertyId} invoiceId={invoiceId} />
      ))}
    </Suspense>
  )
}
