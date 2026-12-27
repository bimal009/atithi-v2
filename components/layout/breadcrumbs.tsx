"use client"

import { Fragment } from "react"
import Link from "next/link"
import { useParams, usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { useProperty } from "@/features/properties/client/use-properties"

const LABELS: Record<string, string> = {
  overview: "Overview",
  api: "Developer API",
  availability: "Prices",
  seo: "SEO",
  whatsapp: "WhatsApp Business",
  organization: "Organization",
}

const NAMED = ["guests", "room-types"]

const toLabel = (segment: string, parent?: string) => {
  if (LABELS[segment]) return LABELS[segment]
  // Ids are not names.
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-/.test(segment)) return "Details"
  if (/^[A-Z]/.test(segment)) return segment
  const words = segment.replaceAll("-", " ")
  if (parent && NAMED.includes(parent)) {
    return words.replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
  }
  return words[0].toUpperCase() + words.slice(1)
}

export function Breadcrumbs() {
  const pathname = usePathname()
  const { propertyId = "" } = useParams<{ propertyId?: string }>()
  const { data: property } = useProperty(propertyId)

  const segments = pathname.split("/").filter(Boolean)
  const crumbs = segments
    .map((segment, index) => ({
      label: segment === propertyId ? (property?.name ?? "Property") : toLabel(segment, segments[index - 1]),
      href: `/${segments.slice(0, index + 1).join("/")}`,
    }))
    // "account" has no page of its own
    .filter((crumb) => crumb.href !== "/account")
    .filter((crumb) => !(propertyId && crumb.href === "/properties"))

  return (
    <Breadcrumb className="min-w-0 flex-1">
      <BreadcrumbList className="flex-nowrap">
        <BreadcrumbItem className="hidden md:inline-flex">
          <BreadcrumbLink render={<Link href="/overview" />}>
            Portfolio
          </BreadcrumbLink>
        </BreadcrumbItem>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <Fragment key={crumb.href}>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem
                className={isLast ? "max-w-48 shrink-0" : "hidden min-w-0 md:inline-flex"}
              >
                {isLast ? (
                  <BreadcrumbPage className="truncate font-medium">
                    {crumb.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    className="truncate"
                    render={<Link href={crumb.href} />}
                  >
                    {crumb.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
