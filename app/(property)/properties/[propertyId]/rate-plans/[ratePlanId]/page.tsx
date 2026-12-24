import type { Metadata } from "next"

import { RatePlanPage } from "@/features/rates/pages/rate-plan-page"

export const metadata: Metadata = { title: "Rate plan" }

export default function Page() {
  return <RatePlanPage />
}
