"use client"

import Link from "next/link"
import { BanknoteIcon, BedDoubleIcon, LogInIcon, LogOutIcon, PlusIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { BarList, TrendChart } from "@/components/shared/charts"
import { ExportButton } from "@/components/shared/export-button"
import { SectionCard } from "@/components/shared/section-card"
import { StatsCard } from "@/components/shared/stats"
import { formatDate, formatNpr, plural } from "@/lib/format"
import { useWaitingChats } from "@/features/inbox/client/use-inbox"

import { usePortfolio } from "../client/use-portfolio"
import { AlertList } from "../components/alert-list"
import { NewBookingsList } from "../components/new-bookings-list"
import { PropertiesTodayTable } from "../components/properties-today-table"
import { WaitingList } from "../components/waiting-list"

export function OverviewPage() {
  const { data } = usePortfolio()
  const { data: chats } = useWaitingChats({ order: "oldest", limit: "3" })

  if (!data || !chats) return <PageSkeleton variant="dashboard" />

  const { properties, alerts, newBookings, forecast, sources, today } = data
  const total = (key: "rooms" | "occupied" | "arrivals" | "departures" | "revenue") =>
    properties.reduce((sum, property) => sum + property[key], 0)
  const nights = sources.reduce((sum, item) => sum + item.nights, 0)
  const month = `1 to ${formatDate(today, "d MMMM")}`

  return (
    <Page>
      <PageHeader
        title="Portfolio overview"
        description={`${formatDate(today, "EEEE d MMMM yyyy")}, ${properties.length} ${properties.length === 1 ? "property" : "properties"}.`}
      >
        <ExportButton
          file="portfolio-today"
          rows={properties.map((property) => ({ Property: property.name, Rooms: property.rooms, Occupied: property.occupied, "Revenue NPR": property.revenue }))}
        />
        <Link href="/properties?edit=new" className={buttonVariants()}>
          <PlusIcon />
          Add property
        </Link>
      </PageHeader>
      <StatsCard
        items={[
          { icon: BedDoubleIcon, label: "Rooms occupied tonight", value: `${total("occupied")} of ${total("rooms")}` },
          { icon: LogInIcon, label: "Arrivals today", value: total("arrivals") },
          { icon: LogOutIcon, label: "Departures today", value: total("departures") },
          { icon: BanknoteIcon, label: "Room revenue this month", value: formatNpr(total("revenue")) },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <SectionCard
          title={`${plural(chats.total, "guest")} waiting for a reply`}
          description="Longest waiting first"
          action={
            <Link href="/inbox" className="text-sm font-medium text-primary hover:underline">
              Open inbox
            </Link>
          }
        >
          <WaitingList chats={chats.items} />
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
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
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
          description={`Share of room nights, ${month}`}
        >
          <BarList
            items={sources.map((item) => ({
              label: item.source,
              value: item.nights,
              text: `${Math.round((item.nights / nights) * 100)}%`,
            }))}
          />
        </SectionCard>
      </div>
      <SectionCard
        title="Occupancy, next 14 days"
        description="Rooms already booked as a share of rooms available"
      >
        <TrendChart
          data={forecast.map((night) => ({ ...night, label: formatDate(night.date, "d MMM") }))}
          format={(value) => `${value}%`}
          config={{
            thisYear: { label: "This year", color: "var(--chart-1)" },
            lastYear: { label: "Same days last year", color: "var(--input)" },
          }}
        />
      </SectionCard>
    </Page>
  )
}
