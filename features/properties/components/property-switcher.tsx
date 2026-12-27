"use client"

import Image from "next/image"
import Link from "next/link"
import { Building2Icon, ChevronsUpDownIcon, PlusIcon } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenuButton } from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { TwoLine } from "@/components/shared/two-line"
import { useMe } from "@/features/member/client/use-member"
import { isOrganizationWide } from "@/features/member/permissions"

import { useProperties } from "../client/use-properties"

export function PropertySwitcher({ propertyId }: { propertyId?: string }) {
  const { data: properties = [], isPending } = useProperties()
  const { data: me } = useMe()
  const current = properties.find((property) => property.id === propertyId)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size="lg"
            className="gap-2 bg-white px-2 ring-1 ring-sidebar-border ring-inset"
          />
        }
      >
        {current ? (
          <Image
            src={current.cover?.url ?? "/no-photo.svg"}
            alt=""
            width={64}
            height={64}
            className="size-9 shrink-0 rounded-lg object-cover"
          />
        ) : (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent">
            <Building2Icon className="size-4 text-sidebar-primary" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">
            {propertyId ? (current?.name ?? "Loading") : "All properties"}
          </span>
          {isPending ? (
            <Skeleton className="mt-1 h-3 w-20" />
          ) : (
            <span className="block truncate text-xs opacity-70">
              {current
                ? current.province
                : `${properties.length} ${properties.length === 1 ? "property" : "properties"}`}
            </span>
          )}
        </span>
        <ChevronsUpDownIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-80">
        <DropdownMenuItem render={<Link href="/overview" />}>
          <Building2Icon />
          All properties
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Properties</DropdownMenuLabel>
          {properties.map((property) => (
            <DropdownMenuItem
              key={property.id}
              render={<Link href={`/properties/${property.id}`} />}
            >
              <Image
                src={property.cover?.url ?? "/no-photo.svg"}
                alt=""
                width={88}
                height={64}
                className="h-8 w-11 rounded-md object-cover"
              />
              <TwoLine
                title={property.name}
                description={property.province}
              />
              {property.status === "Setup" && (
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                  In setup
                </span>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {me && isOrganizationWide(me.role) && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/properties?edit=new" />}>
              <PlusIcon />
              Add property
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
