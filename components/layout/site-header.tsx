import { SidebarTrigger } from "@/components/ui/sidebar"
import { NotificationsPopover } from "@/features/notifications/components/notifications-popover"
import { CommandMenu } from "@/features/search/components/command-menu"

import { Breadcrumbs } from "./breadcrumbs"
import { UserMenu } from "./user-menu"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-3 md:gap-3 md:px-5">
      <SidebarTrigger />
      <Breadcrumbs />
      <CommandMenu />
      <div className="flex items-center justify-end gap-2 md:flex-1">
        <NotificationsPopover />
        <UserMenu />
      </div>
    </header>
  )
}
