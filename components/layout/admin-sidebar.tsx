"use client"

import Link from "next/link"

import { Sidebar, SidebarContent, SidebarHeader, SidebarRail } from "@/components/ui/sidebar"
import { Logo, LogoMark } from "@/components/shared/logo"

import { adminNav } from "./nav"
import { NavMain } from "./nav-main"

export function AdminSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-3">
        <Link href="/a/admin/dashboard" className="flex h-9 items-center px-1">
          <span className="group-data-[collapsible=icon]:hidden">
            <Logo />
          </span>
          <span className="hidden group-data-[collapsible=icon]:block">
            <LogoMark />
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <NavMain groups={adminNav} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
