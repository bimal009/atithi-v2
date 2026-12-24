import type { Metadata } from "next"

import { EditPropertyPage } from "@/features/properties/pages/edit-property-page"

export const metadata: Metadata = { title: "Edit property" }

export default function Page() {
  return <EditPropertyPage />
}
