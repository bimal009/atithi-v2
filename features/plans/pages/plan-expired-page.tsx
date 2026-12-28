"use client"

import { redirect } from "next/navigation"

import { SectionCard } from "@/components/shared/section-card"
import { Logo } from "@/components/shared/logo"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { UserMenu } from "@/components/layout/user-menu"
import { useMe } from "@/features/member/client/use-member"
import { isOrganizationWide } from "@/features/member/permissions"

import { useCurrentSubscription } from "../client/use-subscriptions"
import { PlanTable } from "../components/plan-table"
import { SubscribeDialog } from "../components/subscribe-dialog"

export function PlanExpiredPage() {
  const { data: me } = useMe()

  if (me === undefined) return <PageSkeleton />
  if (!me?.planEnded) redirect("/overview")

  const canPay = isOrganizationWide(me.role)

  return (
    <>
      <header className="flex h-14 items-center justify-between border-b bg-background px-3 md:px-5">
        <Logo />
        <UserMenu />
      </header>
      <Page className="mx-auto max-w-6xl">
        <PageHeader
          title="Your hotel has no active plan"
          description={
            canPay
              ? "New here? We set up your free trial. You can also choose a plan now. Nothing is deleted, and new messages from guests are still saved."
              : `Ask the owner of ${me.organization.name} to renew the plan. Nothing is deleted.`
          }
        />
        {canPay && <Plans />}
      </Page>
    </>
  )
}

function Plans() {
  const { data: current } = useCurrentSubscription()

  if (!current) return null

  return (
    <>
      {current.pending && (
        <SectionCard title="We are checking your payment">
          <p className="text-sm text-muted-foreground">
            Reference {current.pending.reference}. Your hotel opens again when we approve it.
          </p>
        </SectionCard>
      )}
      <PlanTable
        renderAction={(item, period) => <SubscribeDialog plan={item} period={period} disabled={current.pending !== null} />}
      />
    </>
  )
}
