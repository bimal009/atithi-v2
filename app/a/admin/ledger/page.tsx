import type { Metadata } from "next"
import { Suspense } from "react"

import { PageSkeleton } from "@/components/layout/page"
import { AdminLedgerPage } from "@/features/admin/pages/admin-ledger-page"

export const metadata: Metadata = { title: "Credit ledger" }

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminLedgerPage />
    </Suspense>
  )
}
