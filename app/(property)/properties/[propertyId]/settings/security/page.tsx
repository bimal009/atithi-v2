import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { SecurityPage } from "@/features/settings/pages/security-page"

export const metadata: Metadata = { title: "Property security" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/settings/security">) {
  return (
    <Suspense fallback={<PageSkeleton variant="settings" />}>
      {params.then(({ propertyId }) => (
        <SecurityPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
