"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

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

import { getPropertyNav } from "./nav"
import { NavMain } from "./nav-main"

export function PropertySidebar() {
  const { propertyId } = useParams<{ propertyId: string }>()

  return (
    <Sidebar variant="floating" collapsible="icon">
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
            <PropertySwitcher propertyId={propertyId} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain groups={getPropertyNav(propertyId)} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
