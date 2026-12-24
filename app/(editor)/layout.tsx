import { Suspense } from "react"

import { PageSkeleton } from "@/components/layout/page"

// Full screen pages without the sidebar.
export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
}
