"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDownIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

import type { NavGroup, NavItem } from "./nav"

export function NavMain({ groups }: { groups: NavGroup[] }) {
  return groups.map((group, index) => <Group key={group.label ?? index} group={group} />)
}

function Group({ group }: { group: NavGroup }) {
  const pathname = usePathname()
  const { state, isMobile, setOpenMobile } = useSidebar()
  const [toggled, setToggled] = useState<boolean>()

  const isActive = (item: NavItem) =>
    pathname === item.href || (!item.exact && pathname.startsWith(`${item.href}/`))
  const open = toggled ?? (!group.folded || group.items.some(isActive))
  // With only icons showing there is no heading to open a group with.
  const iconsOnly = state === "collapsed" && !isMobile

  return (
    <SidebarGroup className="px-3 py-1">
      <Collapsible open={open || iconsOnly || !group.label} onOpenChange={setToggled}>
        {group.label && (
          <SidebarGroupLabel
            render={<CollapsibleTrigger />}
            className="w-full justify-between px-3 text-muted-foreground hover:text-foreground data-panel-open:[&>svg]:rotate-180"
          >
            {group.label}
            <ChevronDownIcon className="transition-transform" />
          </SidebarGroupLabel>
        )}
        <CollapsibleContent>
          <SidebarMenu>
            {group.items.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  isActive={isActive(item)}
                  tooltip={item.title}
                  className="data-active:bg-primary data-active:text-primary-foreground data-active:hover:bg-primary data-active:hover:text-primary-foreground"
                  render={
                    <Link href={item.href} onClick={() => setOpenMobile(false)} />
                  }
                >
                  <item.icon />
                  <span>{item.title}</span>
                </SidebarMenuButton>
                {item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </CollapsibleContent>
      </Collapsible>
    </SidebarGroup>
  )
}
