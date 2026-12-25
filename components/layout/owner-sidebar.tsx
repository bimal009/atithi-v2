"use client"

import Link from "next/link"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Logo, LogoMark } from "@/components/shared/logo"
import { PropertySwitcher } from "@/features/properties/components/property-switcher"

import { ownerNav } from "./nav"
import { NavMain } from "./nav-main"

export function OwnerSidebar() {
  return (
    <Sidebar variant="floating" collapsible="icon">
      {/* The phone menu opens outside the layout, so the dark theme is set here too */}
      <div
        data-workspace="owner"
        className="flex min-h-0 flex-1 flex-col text-sidebar-foreground"
      >
        <SidebarHeader className="gap-4 p-3">
          <Link href="/overview" className="flex h-9 items-center px-1">
            <span className="group-data-[collapsible=icon]:hidden">
              <Logo />
            </span>
            <span className="hidden group-data-[collapsible=icon]:block">
              <LogoMark />
            </span>
          </Link>
          <SidebarMenu>
            <SidebarMenuItem>
              <PropertySwitcher />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <NavMain groups={ownerNav} />
        </SidebarContent>
      </div>
      <SidebarRail />
    </Sidebar>
  )
}
