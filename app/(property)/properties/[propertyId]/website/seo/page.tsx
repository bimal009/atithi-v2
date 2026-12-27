import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { SeoPage } from "@/features/website/pages/seo-page"

export const metadata: Metadata = { title: "SEO" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/website/seo">) {
  return (
    <Suspense fallback={<PageSkeleton variant="form" />}>
      {params.then(({ propertyId }) => (
        <SeoPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
