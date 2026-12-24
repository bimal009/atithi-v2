"use client"

import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { DemoButton } from "@/components/shared/demo-button"
import { PriceLines } from "@/components/shared/description-list"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { PLANS } from "@/features/plans/api/plans"
import { PlanTable } from "@/features/plans/components/plan-table"
import { CONTACT } from "@/lib/constants"
import { formatDate, formatNpr, formatNumber } from "@/lib/format"

import { useBilling } from "../client/use-organization"

export function BillingPage() {
  const { data } = useBilling()

  if (!data) return <PageSkeleton />

  const plan = PLANS.find((item) => item.id === data.planId)!
  const extraProperties = Math.max(data.properties - plan.properties, 0)
  const extraPrice = extraProperties * (plan.extraProperty?.[data.period] ?? 0)
  const price = plan[data.period] + extraPrice
  const vat = price * 0.13
  const creditsUsed = data.creditUsage.reduce((sum, item) => sum + item.credits, 0)
  const usage = [
    { name: "Properties", used: data.properties, included: plan.properties + extraProperties },
    { name: "Rooms", used: data.rooms, included: plan.rooms + extraProperties * plan.extraRooms },
    { name: "Members", used: data.members, included: plan.members + extraProperties * plan.extraMembers },
    { name: "Plan credits this month", used: creditsUsed, included: plan.credits },
  ]

  return (
    <Page>
      <PageHeader
        title="Subscription and billing"
        description="One subscription covers every property in your organization."
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-5">
          <SectionCard title={`${plan.name} plan`} description={plan.description}>
            <p className="text-3xl font-semibold tracking-tight tabular-nums">{formatNpr(price)}</p>
            <p className="mt-1 text-muted-foreground">
              {data.period === "yearly" ? "for 1 year" : "for 6 months"}, plus VAT
            </p>
            <ul className="mt-6 flex flex-col gap-4">
              {usage.map((item) => (
                <li key={item.name}>
                  <div className="mb-1.5 flex justify-between tabular-nums">
                    <span>{item.name}</span>
                    <span className="text-muted-foreground">
                      {formatNumber(item.used)} of {formatNumber(item.included)}
                    </span>
                  </div>
                  <Progress value={(item.used / item.included) * 100} aria-label={item.name} />
                </li>
              ))}
            </ul>
          </SectionCard>
          <SectionCard title="Credits" description="Plan credits are used first, then top-up credits.">
            <PriceLines
              items={data.creditUsage.map((item) => [item.use, formatNumber(item.credits)] as [string, string])}
              total={["Used this month", formatNumber(creditsUsed)]}
            />
            <p className="mt-4 text-sm text-muted-foreground">
              {formatNumber(data.topUpCredits)} top-up credits left.{" "}
              <a href={CONTACT.whatsapp} className="font-medium text-foreground underline underline-offset-4">
                Buy more on WhatsApp
              </a>
            </p>
          </SectionCard>
          <SectionCard title="Invoices" flush>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {data.invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell>{invoice.id}</TableCell>
                    <TableCell>{invoice.period}</TableCell>
                    <TableCell>
                      <StatusBadge status="Paid" />
                    </TableCell>
                    <TableCell className="text-right">{formatNumber(invoice.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </div>
        <SectionCard title="Next payment">
          <PriceLines
            items={[
              [`${plan.name} plan`, formatNumber(plan[data.period])],
              ...(extraProperties
                ? [[`${extraProperties} extra properties`, formatNumber(extraPrice)] as [string, string]]
                : []),
              ["VAT 13%", formatNumber(vat)],
            ]}
            total={[`Due ${formatDate(data.dueOn, "d MMMM yyyy")}`, formatNpr(price + vat)]}
          />
          <p className="mt-4 text-sm text-muted-foreground">
            To pay or change your plan,{" "}
            <a href={CONTACT.whatsapp} className="font-medium text-foreground underline underline-offset-4">
              message us on WhatsApp
            </a>
            .
          </p>
        </SectionCard>
      </div>
      <section className="mt-3">
        <h2 className="mb-4 text-lg font-semibold">Change plan</h2>
        <PlanTable
          renderAction={(item) => (
            <DemoButton className="w-full" disabled={item.id === plan.id}>
              {item.id === plan.id ? "Current plan" : `Switch to ${item.name}`}
            </DemoButton>
          )}
        />
      </section>
    </Page>
  )
}
