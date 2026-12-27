import { Suspense } from "react"

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AdminSidebar } from "@/components/layout/admin-sidebar"
import { PageSkeleton } from "@/components/layout/page"
import { UserMenu } from "@/components/layout/user-menu"

// proxy.ts lets only admins in, and the API checks the role again.
export default function AdminLayout({ children }: LayoutProps<"/a/admin">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SidebarProvider>
        <AdminSidebar />
        <SidebarInset className="min-w-0 overflow-clip">
          <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b bg-background px-3 md:px-5">
            <SidebarTrigger />
            <UserMenu />
          </header>
          <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
        </SidebarInset>
      </SidebarProvider>
    </Suspense>
  )
}
