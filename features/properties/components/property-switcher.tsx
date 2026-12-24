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
import { TwoLine } from "@/components/shared/two-line"

import { useProperties } from "../client/use-properties"

export function PropertySwitcher({ propertyId }: { propertyId?: string }) {
  const { data: properties = [] } = useProperties()
  const current = properties.find((property) => property.id === propertyId)
  const rooms = properties.reduce((sum, property) => sum + property.rooms, 0)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size="lg"
            className="ring-1 ring-sidebar-border ring-inset"
          />
        }
      >
        {current ? (
          <Image
            src={current.image}
            alt=""
            width={64}
            height={64}
            className="size-8 shrink-0 rounded-md object-cover"
          />
        ) : (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-accent">
            <Building2Icon className="size-4 text-sidebar-primary" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">
            {propertyId ? (current?.name ?? "Loading") : "All properties"}
          </span>
          <span className="block truncate text-xs opacity-70">
            {current
              ? `${current.province}, ${current.rooms} rooms`
              : `${properties.length} properties, ${rooms} rooms`}
          </span>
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
                src={property.image}
                alt=""
                width={88}
                height={64}
                className="h-8 w-11 rounded-md object-cover"
              />
              <TwoLine
                title={property.name}
                description={`${property.province}, ${property.rooms} rooms`}
              />
              <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">
                {property.status === "Setup"
                  ? "In setup"
                  : `${property.rooms - property.occupied} free`}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/properties?edit=new" />}>
          <PlusIcon />
          Add property
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
