"use client"

import Link from "next/link"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { buttonVariants } from "@/components/ui/button"
import { Logo, LogoMark } from "@/components/shared/logo"
import { useMe } from "@/features/member/client/use-member"
import { isOrganizationWide } from "@/features/member/permissions"
import { PLANS } from "@/features/plans/api/plans"
import { useCurrentSubscription } from "@/features/plans/client/use-subscriptions"
import { PropertySwitcher } from "@/features/properties/components/property-switcher"
import { formatDate } from "@/lib/format"

import { ownerNav } from "./nav"
import { NavMain } from "./nav-main"

export function OwnerSidebar() {
  const { data: me } = useMe()

  return (
    <Sidebar collapsible="icon">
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
        {/* Only an owner or admin can pay */}
        {me && isOrganizationWide(me.role) && (
          <SidebarFooter className="p-3 group-data-[collapsible=icon]:hidden">
            <UpgradeCard />
          </SidebarFooter>
        )}
      </div>
      <SidebarRail />
    </Sidebar>
  )
}

function UpgradeCard() {
  const { data: current } = useCurrentSubscription()
  if (!current) return null
  const { active, trialEndsAt } = current
  // Nothing to offer on the biggest plan.
  if (active?.planId === PLANS.at(-1)!.id) return null

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent p-3">
      <p className="text-sm font-medium">
        {active ? `${PLANS.find((plan) => plan.id === active.planId)!.name} plan` : "Free trial"}
      </p>
      <p className="text-xs text-sidebar-foreground/70">
        {!active && trialEndsAt
          ? `Ends on ${formatDate(trialEndsAt, "d MMM yyyy")}.`
          : "Get more properties, rooms and team members."}
      </p>
      <Link href="/organization/billing" className={buttonVariants({ size: "sm" })}>
        Upgrade
      </Link>
    </div>
  )
}
