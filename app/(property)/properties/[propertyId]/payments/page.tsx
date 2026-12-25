import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { PaymentsPage } from "@/features/payments/pages/payments-page"

export const metadata: Metadata = { title: "Payments" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/payments">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <PaymentsPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
