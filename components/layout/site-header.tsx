import { SidebarTrigger } from "@/components/ui/sidebar"
import { NotificationsPopover } from "@/features/notifications/components/notifications-popover"
import { CommandMenu } from "@/features/search/components/command-menu"

import { Breadcrumbs } from "./breadcrumbs"
import { UserMenu } from "./user-menu"

export function SiteHeader() {
  return (
    <header className="sticky top-3 z-20 mx-3 mt-3 flex h-14 shrink-0 items-center gap-2 rounded-full glass bg-white/75 pr-2.5 pl-4 md:gap-3">
      <SidebarTrigger className="-ml-1.5" />
      <Breadcrumbs />
      <CommandMenu />
      <NotificationsPopover />
      <UserMenu />
    </header>
  )
}
