import type { Metadata } from "next"

import { FloorsPage } from "@/features/floor/pages/floors-page"

export const metadata: Metadata = { title: "Floors" }

export default function Page() {
  return <FloorsPage />
}
