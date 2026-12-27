import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { GeneralPage } from "@/features/settings/pages/general-page"

export const metadata: Metadata = { title: "Settings" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/settings">) {
  return (
    <Suspense fallback={<PageSkeleton variant="settings" />}>
      {params.then(({ propertyId }) => (
        <GeneralPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
