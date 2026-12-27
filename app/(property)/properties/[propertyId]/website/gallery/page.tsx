import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { GalleryPage } from "@/features/website/pages/gallery-page"

export const metadata: Metadata = { title: "Gallery" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/website/gallery">) {
  return (
    <Suspense fallback={<PageSkeleton variant="cards" />}>
      {params.then(({ propertyId }) => (
        <GalleryPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
