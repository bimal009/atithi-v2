import type { Metadata } from "next"

import { WebsitePage } from "@/features/website/pages/website-page"

export const metadata: Metadata = { title: "Website" }

export default function Page() {
  return <WebsitePage />
}
