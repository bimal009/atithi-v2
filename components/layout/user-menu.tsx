"use client"

import Link from "next/link"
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
import { UserAvatar } from "@/components/shared/user-avatar"

export function UserMenu() {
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
        <UserAvatar name="Bimal Pandey" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block text-sm font-semibold text-foreground">
              Bimal Pandey
            </span>
            Owner, Pandey Hospitality Group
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
        <DropdownMenuItem render={<Link href="/login" />}>
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
