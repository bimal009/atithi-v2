import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { EditorPage } from "@/features/website/pages/editor-page"

export const metadata: Metadata = { title: "Website editor" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/website/editor">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <EditorPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
