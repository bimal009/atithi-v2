import { Suspense } from "react"

import { PageSkeleton } from "@/components/layout/page"
import { WorkspaceGate } from "@/components/layout/workspace-gate"

// Full screen pages without the sidebar.
export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <WorkspaceGate>{children}</WorkspaceGate>
    </Suspense>
  )
}
