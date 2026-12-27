import type { Metadata } from "next"

import { AdminHotelsPage } from "@/features/admin/pages/admin-hotels-page"

export const metadata: Metadata = { title: "Hotels" }

export default function Page() {
  return <AdminHotelsPage />
}
