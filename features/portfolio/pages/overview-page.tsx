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
import { formatDate, formatNpr } from "@/lib/format"

import { useOverview } from "../client/use-portfolio"
import { AlertList } from "../components/alert-list"
import { PropertiesTodayTable } from "../components/properties-today-table"

export function OverviewPage() {
  const { data } = useOverview()

  if (!data) return <PageSkeleton />

  const { properties, alerts, forecast, sources } = data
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
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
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
        </div>
        <div className="grid min-w-0 items-start gap-5 md:grid-cols-2 xl:grid-cols-1">
          <SectionCard title="Needs attention">
            <AlertList alerts={alerts} />
          </SectionCard>
          <SectionCard
            title="Where bookings came from"
            description="Share of room nights, 1 to 23 December"
          >
            <BarList items={sources} />
          </SectionCard>
        </div>
      </div>
    </Page>
  )
}
