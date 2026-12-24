import type { Metadata } from "next"

import { NewPropertyPage } from "@/features/properties/pages/new-property-page"

export const metadata: Metadata = { title: "Add property" }

export default function Page() {
  return <NewPropertyPage />
}
