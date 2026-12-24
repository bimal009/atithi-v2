import type { Metadata } from "next"

import { RatePlansPage } from "@/features/rates/pages/rate-plans-page"

export const metadata: Metadata = { title: "Rate plans" }

export default function Page() {
  return <RatePlansPage />
}
