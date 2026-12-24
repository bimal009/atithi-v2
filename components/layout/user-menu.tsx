"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { Building2Icon, LogOutIcon, ShieldIcon, UsersIcon } from "lucide-react"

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
import { toast } from "@/components/ui/toast"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useLogout } from "@/features/auth/client/use-auth"
import { authClient } from "@/lib/auth"

export function UserMenu() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const logout = useLogout()
  const { data: session } = authClient.useSession()
  const name = session?.user.name ?? "Account"

  const onLogout = () =>
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear()
        router.push("/login")
      },
      onError: (error) => toast.add({ title: error.message, type: "error" }),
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
        <DropdownMenuItem render={<Link href="/organization" />}>
          <Building2Icon />
          Organization profile
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/organization/team" />}>
          <UsersIcon />
          Team
        </DropdownMenuItem>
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
