"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import posthog from "posthog-js"
import { Building2Icon, LayoutDashboardIcon, LogOutIcon, ShieldIcon, UsersIcon } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useLogout } from "@/features/auth/client/use-auth"
import { useMe } from "@/features/member/client/use-member"
import { isOrganizationWide } from "@/features/member/permissions"
import { authClient } from "@/lib/auth"

export function UserMenu() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const logout = useLogout()
  const { data: session } = authClient.useSession()
  const { data: me } = useMe()
  const name = session?.user.name ?? "Account"

  const userId = session?.user.id

  // Only the id, so PostHog never gets the name or email.
  useEffect(() => {
    if (userId && posthog.__loaded) posthog.identify(userId)
  }, [userId])

  const onLogout = () =>
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear()
        if (posthog.__loaded) posthog.reset()
        router.push("/login")
      },
    })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="rounded-full"
            aria-label="Account menu"
          />
        }
      >
        <UserAvatar name={name} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block text-sm font-semibold text-foreground">
              {name}
            </span>
            {session?.user.email}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {session?.user.role === "admin" && (
          <DropdownMenuItem render={<Link href="/a/admin/dashboard" />}>
            <LayoutDashboardIcon />
            Admin
          </DropdownMenuItem>
        )}
        {me && isOrganizationWide(me.role) && (
          <>
            <DropdownMenuItem render={<Link href="/organization" />}>
              <Building2Icon />
              Organization profile
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/organization/team" />}>
              <UsersIcon />
              Team
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem render={<Link href="/account/security" />}>
          <ShieldIcon />
          Account security
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout}>
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
