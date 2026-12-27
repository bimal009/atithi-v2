"use client"


import { Card } from "@/components/ui/card"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { BarList, ColumnChart } from "@/components/shared/charts"
import { ExportButton } from "@/components/shared/export-button"
import { SectionCard } from "@/components/shared/section-card"
import { Stat } from "@/components/shared/stats"
import { formatDate, formatNpr, formatNumber } from "@/lib/format"

import { usePortfolio } from "../client/use-portfolio"

export function AnalyticsPage() {
  const { data } = usePortfolio()

  if (!data) return <PageSkeleton variant="dashboard" />

  const { month, previous } = data
  const figures = [
    { label: "Total room revenue", now: month.revenue, before: previous.revenue, format: formatNpr },
    {
      label: "Occupancy",
      now: month.nights / (month.available || 1),
      before: previous.nights / (previous.available || 1),
      format: (value: number) => `${(value * 100).toFixed(1)}%`,
    },
    {
      label: "Average daily rate",
      now: month.revenue / (month.nights || 1),
      before: previous.revenue / (previous.nights || 1),
      format: formatNpr,
    },
    {
      label: "Revenue per available room",
      now: month.revenue / (month.available || 1),
      before: previous.revenue / (previous.available || 1),
      format: formatNpr,
    },
  ]

  return (
    <Page>
      <PageHeader
        title="Portfolio analytics"
        description={`1 to ${formatDate(data.today, "d MMMM yyyy")}, compared with the same days a month earlier.`}
      >
        <ExportButton
          file="portfolio-analytics"
          rows={data.properties.map((property) => ({ Property: property.name, Rooms: property.rooms, Occupied: property.occupied, "Revenue NPR": property.revenue }))}
        />
      </PageHeader>
      <Card className="grid gap-8 p-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          {figures.map((figure) => (
            <Stat
              key={figure.label}
              label={figure.label}
              value={figure.format(figure.now)}
              change={figure.before ? `${Math.abs((figure.now / figure.before - 1) * 100).toFixed(1)}%` : undefined}
              down={figure.now < figure.before}
            />
          ))}
        </div>
        <div className="min-w-0">
          <h2 className="mb-3 text-sm font-semibold">Revenue per day, in lakh rupees</h2>
          <ColumnChart
            className="h-80"
            data={data.daily.map((day) => ({ label: formatDate(day.date, "d"), revenue: day.revenue }))}
            format={(value) => `${value / 100000} L`}
            config={{ revenue: { label: "Revenue", color: "var(--chart-1)" } }}
          />
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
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
            items={data.sources.map((item) => ({
              label: item.source,
              value: item.revenue,
              text: formatNumber(item.revenue),
            }))}
          />
        </SectionCard>
      </div>
    </Page>
  )
}
