import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { FloorsPage } from "@/features/floor/pages/floors-page"

export const metadata: Metadata = { title: "Floors" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/floors">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <FloorsPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
