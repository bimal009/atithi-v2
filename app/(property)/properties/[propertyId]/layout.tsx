import { Suspense } from "react"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { PageSkeleton } from "@/components/layout/page"
import { PropertySidebar } from "@/components/layout/property-sidebar"
import { SiteHeader } from "@/components/layout/site-header"

export default function PropertyLayout({
  children,
}: LayoutProps<"/properties/[propertyId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SidebarProvider>
        <PropertySidebar />
        <SidebarInset className="min-w-0 overflow-clip">
          <SiteHeader />
          <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
        </SidebarInset>
      </SidebarProvider>
    </Suspense>
  )
}
