import type { Metadata } from "next"
import { Suspense } from "react"

import { PageSkeleton } from "@/components/layout/page"
import { AdminDataPage } from "@/features/admin/pages/admin-data-page"

export const metadata: Metadata = { title: "All data" }

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminDataPage />
    </Suspense>
  )
}
