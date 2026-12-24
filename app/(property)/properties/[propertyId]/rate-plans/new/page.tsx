import type { Metadata } from "next"

import { NewRatePlanPage } from "@/features/rates/pages/new-rate-plan-page"

export const metadata: Metadata = { title: "Add rate plan" }

export default function Page() {
  return <NewRatePlanPage />
}
