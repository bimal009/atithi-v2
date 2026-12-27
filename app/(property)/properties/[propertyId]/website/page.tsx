import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { WebsitePage } from "@/features/website/pages/website-page"

export const metadata: Metadata = { title: "Website" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/website">) {
  return (
    <Suspense fallback={<PageSkeleton variant="cards" />}>
      {params.then(({ propertyId }) => (
        <WebsitePage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
