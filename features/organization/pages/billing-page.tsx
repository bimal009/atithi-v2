"use client"

import { parseAsInteger, useQueryState } from "nuqs"

import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SectionCard } from "@/components/shared/section-card"
import { Stat } from "@/components/shared/stats"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { PLANS } from "@/features/plans/api/plans"
import { useCurrentSubscription, useSubscriptions } from "@/features/plans/client/use-subscriptions"
import { CreditUsage } from "@/features/plans/components/credit-usage"
import { PlanTable } from "@/features/plans/components/plan-table"
import { SubscribeDialog } from "@/features/plans/components/subscribe-dialog"
import { periodLabels, subscriptionLabels, type PlanId } from "@/features/plans/schema"
import { formatDate, formatNpr, formatNumber } from "@/lib/format"

const planOf = (planId: PlanId) => PLANS.find((plan) => plan.id === planId)!

export function BillingPage() {
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1))
  const { data: current } = useCurrentSubscription()
  const { data: payments } = useSubscriptions(page)

  if (!current || !payments) return <PageSkeleton />

  const { active, pending, trialEndsAt, used, credits, limits } = current
  const plan = active && planOf(active.planId)
  const onTrial = trialEndsAt !== null && new Date(trialEndsAt) > new Date()

  return (
    <Page>
      <PageHeader
        title="Subscription and billing"
        description="One subscription covers every property in your organization."
      />
      <SectionCard
        title={plan ? `${plan.name} plan` : onTrial ? "Free trial" : "No active plan"}
        description={
          pending
            ? `We are checking your ${planOf(pending.planId).name} payment, reference ${pending.reference}.`
            : active?.endsAt
              ? `Paid until ${formatDate(active.endsAt, "d MMM yyyy")}.`
              : onTrial
                ? `Ends on ${formatDate(trialEndsAt, "d MMM yyyy")}. Choose a plan below when you are ready.`
                : "Choose a plan below to continue."
        }
      >
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Properties" value={used.properties} note={limits ? `of ${limits.properties}` : undefined} />
          <Stat label="Rooms" value={used.rooms} note={limits ? `of ${limits.rooms}` : undefined} />
          <Stat label="Team members" value={used.members} note={limits ? `of ${limits.members}` : undefined} />
          {credits && <Stat label="Credits left" value={formatNumber(credits.left)} note={`of ${formatNumber(credits.total)}`} />}
        </div>
      </SectionCard>
      <section className="mt-3">
        <h2 className="mb-4 text-lg font-semibold">Plans</h2>
        <PlanTable
          renderAction={(item, period) => <SubscribeDialog plan={item} period={period} disabled={pending !== null} />}
        />
      </section>
      <section className="mt-3">
        <h2 className="mb-4 text-lg font-semibold">Credits used</h2>
        <CreditUsage />
      </section>
      <section className="mt-3">
        <h2 className="mb-4 text-lg font-semibold">Payments</h2>
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Covers</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {planOf(item.planId).name}, {periodLabels[item.period]}
                  </TableCell>
                  <TableCell>
                    {item.method} {item.reference}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {item.startsAt && item.endsAt
                      ? `${formatDate(item.startsAt, "d MMM yyyy")} to ${formatDate(item.endsAt, "d MMM yyyy")}`
                      : "Not started"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={subscriptionLabels[item.status]} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatNpr(item.amount)}</TableCell>
                </TableRow>
              ))}
              {payments.items.length === 0 && <TableEmpty columns={5} title="No payments yet" />}
            </TableBody>
          </Table>
          <TablePagination page={page} total={payments.total} noun="payments" onPageChange={setPage} />
        </Card>
      </section>
    </Page>
  )
}
