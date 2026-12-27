"use client"

import Link from "next/link"
import { redirect, useParams, usePathname } from "next/navigation"
import { LockIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { useMe } from "@/features/member/client/use-member"

import { canOpen, getPropertyNav, ownerNav } from "./nav"
import { Page, PageSkeleton } from "./page"

// Decides what a signed in person sees first: their hotel, the setup, or the "plan expired" page.
export function WorkspaceGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { propertyId } = useParams<{ propertyId?: string }>()
  const { data: me } = useMe()

  if (me === undefined) return <PageSkeleton />
  if (me === null) redirect("/onboarding")
  if (me.planEnded) redirect("/plan-expired")

  // The longest address that fits is the page itself.
  const current = [...ownerNav, ...(propertyId ? getPropertyNav(propertyId) : [])]
    .flatMap((group) => group.items)
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .toSorted((a, b) => b.href.length - a.href.length)[0]

  if (current && !canOpen(current, me, propertyId)) {
    return (
      <Page>
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LockIcon />
            </EmptyMedia>
            <EmptyTitle>Your role cannot open this page</EmptyTitle>
            <EmptyDescription>Ask the owner if you need it.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/overview" className={buttonVariants()}>
              Go to overview
            </Link>
          </EmptyContent>
        </Empty>
      </Page>
    )
  }
  return children
}
