import type { Metadata } from "next"
import { Suspense } from "react"

import { PageSkeleton } from "@/components/layout/page"
import { AdminCreditsPage } from "@/features/admin/pages/admin-credits-page"

export const metadata: Metadata = { title: "Credits" }

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminCreditsPage />
    </Suspense>
  )
}
