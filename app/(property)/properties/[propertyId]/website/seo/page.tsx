import type { Metadata } from "next"

import { SeoPage } from "@/features/website/pages/seo-page"

export const metadata: Metadata = { title: "SEO" }

export default function Page() {
  return <SeoPage />
}
