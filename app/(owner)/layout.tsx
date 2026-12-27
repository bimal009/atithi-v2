import { Suspense } from "react"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { OwnerSidebar } from "@/components/layout/owner-sidebar"
import { PageSkeleton } from "@/components/layout/page"
import { SiteHeader } from "@/components/layout/site-header"
import { WorkspaceGate } from "@/components/layout/workspace-gate"

export default function OwnerLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SidebarProvider data-workspace="owner">
        <OwnerSidebar />
        <SidebarInset className="min-w-0 overflow-clip">
          <SiteHeader />
          <Suspense fallback={<PageSkeleton />}>
            <WorkspaceGate>{children}</WorkspaceGate>
          </Suspense>
        </SidebarInset>
      </SidebarProvider>
    </Suspense>
  )
}
