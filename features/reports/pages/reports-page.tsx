"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { BarList, ColumnChart, TrendChart } from "@/components/shared/charts"
import { ExportButton } from "@/components/shared/export-button"
import { SectionCard } from "@/components/shared/section-card"
import { formatDate, formatNumber } from "@/lib/format"

import { useReports } from "../client/use-reports"
import { CountriesTable } from "../components/countries-table"

export function ReportsPage({ propertyId }: { propertyId: string }) {
  const { data } = useReports(propertyId)

  if (!data) return <PageSkeleton variant="dashboard" />

  const months = data.months.map((month) => ({
    label: formatDate(month.month, "MMM"),
    revenue: Math.round(month.revenue / 1000) / 100,
    occupancy: month.available ? Math.round((month.nights / month.available) * 100) : 0,
    rate: month.nights ? Math.round(month.revenue / month.nights) : 0,
  }))
  const reservations = data.leadTime.reduce((sum, item) => sum + item.count, 0)

  return (
    <Page>
      <PageHeader
        title="Reports"
        description="Last 12 months, from your reservations."
      >
        <ExportButton
          file="revenue-by-month"
          rows={months.map((month) => ({ Month: month.label, "Revenue lakh NPR": month.revenue, "Occupancy %": month.occupancy, "Average rate NPR": month.rate }))}
        />
      </PageHeader>
      <SectionCard title="Room revenue by month" description="In lakh rupees">
        <ColumnChart
          data={months}
          format={(value) => `${value} L`}
          config={{ revenue: { label: "Revenue, lakh", color: "var(--chart-1)" } }}
        />
      </SectionCard>
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Occupancy by month">
          <TrendChart
            data={months}
            format={(value) => `${value}%`}
            config={{ occupancy: { label: "Occupancy, %", color: "var(--chart-1)" } }}
          />
        </SectionCard>
        <SectionCard title="Average daily rate by month" description="In rupees">
          <TrendChart
            data={months}
            format={formatNumber}
            config={{ rate: { label: "Average rate", color: "var(--chart-2)" } }}
          />
        </SectionCard>
        <SectionCard title="How far ahead guests book" description="Share of reservations made in the last 90 days">
          <BarList
            items={data.leadTime.map((item) => ({
              label: item.label,
              value: item.count,
              text: `${reservations ? Math.round((item.count / reservations) * 100) : 0}%`,
            }))}
          />
        </SectionCard>
        <SectionCard title="Where guests come from" description="Room nights, last 90 days" flush>
          <CountriesTable countries={data.countries} />
        </SectionCard>
      </div>
    </Page>
  )
}
