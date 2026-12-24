"use client"

import Link from "next/link"
import { PlusIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { BarList, TrendChart } from "@/components/shared/charts"
import { ExportButton } from "@/components/shared/export-button"
import { SectionCard } from "@/components/shared/section-card"
import { StatsCard } from "@/components/shared/stats"
import { TODAY } from "@/lib/constants"
import { formatDate, formatNpr, formatNumber } from "@/lib/format"
import { useWaitingChats } from "@/features/inbox/client/use-inbox"
import { useBilling } from "@/features/organization/client/use-organization"
import { PLANS } from "@/features/plans/api/plans"

import { useOverview } from "../client/use-portfolio"
import { AlertList } from "../components/alert-list"
import { NewBookingsList } from "../components/new-bookings-list"
import { PropertiesTodayTable } from "../components/properties-today-table"
import { WaitingList } from "../components/waiting-list"

export function OverviewPage() {
  const { data } = useOverview()
  const { data: chats } = useWaitingChats()
  const { data: billing } = useBilling()

  if (!data || !chats || !billing) return <PageSkeleton />

  const { properties, alerts, newBookings, forecast, sources } = data
  // Chats arrive newest first, so the longest waiting are at the end.
  const oldestChats = chats.slice(-3).reverse()
  const plan = PLANS.find((item) => item.id === billing.planId)!
  const creditsUsed = billing.creditUsage.reduce((sum, item) => sum + item.credits, 0)
  const creditsLeft = Math.max(plan.credits - creditsUsed, 0) + billing.topUpCredits
  const aiReplies = billing.creditUsage.find((item) => item.use === "AI replies")?.credits ?? 0
  const total = (key: "rooms" | "occupied" | "arrivals" | "departures" | "revenue") =>
    properties.reduce((sum, property) => sum + property[key], 0)

  return (
    <Page>
      <PageHeader
        title="Portfolio overview"
        description={`${formatDate(TODAY, "EEEE d MMMM yyyy")}, all ${properties.length} properties, Nepal time.`}
      >
        <ExportButton
          file="portfolio-today"
          rows={properties.map((property) => ({ Property: property.name, Rooms: property.rooms, Occupied: property.occupied, "Revenue NPR": property.revenue }))}
        />
        <Link href="/properties/new" className={buttonVariants()}>
          <PlusIcon />
          Add property
        </Link>
      </PageHeader>
      <StatsCard
        items={[
          {
            label: "Rooms occupied tonight",
            value: `${total("occupied")} of ${total("rooms")}`,
            change: "5 rooms",
            note: "vs last Wednesday",
          },
          { label: "Arrivals today", value: total("arrivals"), note: "9 already checked in" },
          { label: "Departures today", value: total("departures"), note: "11 completed" },
          {
            label: "Revenue, 1 to 23 Dec",
            value: formatNpr(total("revenue")),
            change: "8.4%",
            note: "vs November",
          },
        ]}
      />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <SectionCard
          title={`${chats.length} guests waiting for a reply`}
          description="Longest waiting first"
          action={
            <Link href="/inbox" className="text-sm font-medium text-primary hover:underline">
              Open inbox
            </Link>
          }
        >
          <WaitingList chats={oldestChats} />
          <p className="mt-4 border-t pt-3 text-xs text-muted-foreground tabular-nums">
            {formatNumber(aiReplies)} AI replies this month, {formatNumber(creditsLeft)} credits left
          </p>
        </SectionCard>
        <SectionCard title="Needs attention">
          <AlertList alerts={alerts} />
        </SectionCard>
      </div>
      <SectionCard
        title="Properties today"
        flush
        action={
          <Link href="/properties" className="text-sm font-medium text-primary hover:underline">
            Manage properties
          </Link>
        }
      >
        <PropertiesTodayTable properties={properties} />
      </SectionCard>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <SectionCard
          title="New bookings"
          description="Latest in the last 24 hours"
          action={
            <Link href="/reservations" className="text-sm font-medium text-primary hover:underline">
              All reservations
            </Link>
          }
        >
          <NewBookingsList bookings={newBookings} />
        </SectionCard>
        <SectionCard
          title="Where bookings came from"
          description="Share of room nights, 1 to 23 December"
        >
          <BarList items={sources} />
        </SectionCard>
      </div>
      <SectionCard
        title="Occupancy, next 14 days"
        description="Rooms already booked as a share of rooms available"
      >
        <TrendChart
          data={forecast}
          format={(value) => `${value}%`}
          config={{
            thisYear: { label: "This year", color: "var(--chart-1)" },
            lastYear: { label: "Same dates 2025", color: "var(--input)" },
          }}
        />
      </SectionCard>
    </Page>
  )
}
