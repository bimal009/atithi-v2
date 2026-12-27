import type { Metadata } from "next"
import { Suspense } from "react"

import { PageSkeleton } from "@/components/layout/page"
import { PlanExpiredPage } from "@/features/plans/pages/plan-expired-page"

export const metadata: Metadata = { title: "Plan expired" }

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlanExpiredPage />
    </Suspense>
  )
}
