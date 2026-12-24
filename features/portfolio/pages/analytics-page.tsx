"use client"


import { Card } from "@/components/ui/card"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { BarList, ColumnChart } from "@/components/shared/charts"
import { ExportButton } from "@/components/shared/export-button"
import { SectionCard } from "@/components/shared/section-card"
import { Stat } from "@/components/shared/stats"
import { CHANNELS } from "@/lib/constants"
import { formatNpr, formatNumber } from "@/lib/format"

import { useAnalytics } from "../client/use-portfolio"

export function AnalyticsPage() {
  const { data } = useAnalytics()

  if (!data) return <PageSkeleton />

  const revenue = data.properties.reduce((sum, property) => sum + property.revenue, 0)

  return (
    <Page>
      <PageHeader
        title="Portfolio analytics"
        description="1 to 23 December 2026, compared with November."
      >
        <ExportButton
          file="portfolio-analytics"
          rows={data.properties.map((property) => ({ Property: property.name, Rooms: property.rooms, Occupied: property.occupied, "Revenue NPR": property.revenue }))}
        />
      </PageHeader>
      <Card className="grid gap-8 p-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <Stat label="Total room revenue" value={formatNpr(revenue)} change="8.4%" note="vs November" />
          <Stat label="Occupancy" value="57.7%" change="3.1 pts" />
          <Stat label="Average daily rate" value={formatNpr(7315)} change="2.2%" />
          <Stat label="Revenue per available room" value={formatNpr(4217)} change="6.7%" />
        </div>
        <div className="min-w-0">
          <h2 className="mb-3 text-sm font-semibold">Revenue per day, in lakh rupees</h2>
          <ColumnChart
            className="h-80"
            data={data.daily}
            format={(value) => `${value / 100000} L`}
            config={{ revenue: { label: "Revenue", color: "var(--chart-1)" } }}
          />
        </div>
      </Card>
      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Revenue by property">
          <BarList
            items={data.properties.map((property) => ({
              label: property.name,
              value: property.revenue,
              text: formatNumber(property.revenue),
            }))}
          />
        </SectionCard>
        <SectionCard title="Revenue by booking source">
          <BarList
            items={data.channels.map((item) => ({
              label: CHANNELS[item.channel].name,
              value: item.revenue,
              text: formatNumber(item.revenue),
            }))}
          />
        </SectionCard>
      </div>
    </Page>
  )
}
