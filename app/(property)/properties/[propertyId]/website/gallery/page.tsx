import type { Metadata } from "next"

import { GalleryPage } from "@/features/website/pages/gallery-page"

export const metadata: Metadata = { title: "Gallery" }

export default function Page() {
  return <GalleryPage />
}
