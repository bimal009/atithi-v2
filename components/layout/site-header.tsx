import { SidebarTrigger } from "@/components/ui/sidebar"
import { NotificationsPopover } from "@/features/notifications/components/notifications-popover"
import { CommandMenu } from "@/features/search/components/command-menu"

import { Breadcrumbs } from "./breadcrumbs"
import { UserMenu } from "./user-menu"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b bg-card px-4 md:px-6">
      <SidebarTrigger className="-ml-2" />
      <Breadcrumbs />
      <CommandMenu />
      <NotificationsPopover />
      <UserMenu />
    </header>
  )
}
