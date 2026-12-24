"use client"


import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { BarList, ColumnChart, TrendChart } from "@/components/shared/charts"
import { ExportButton } from "@/components/shared/export-button"
import { SectionCard } from "@/components/shared/section-card"
import { formatNumber } from "@/lib/format"

import { useReports } from "../client/use-reports"
import { CountriesTable } from "../components/countries-table"

export function ReportsPage() {
  const { data } = useReports()

  if (!data) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Reports"
        description="Last 12 months. December is on track to be the best month of 2026."
      >
        <ExportButton
          file="revenue-by-month"
          rows={data.months.map((month) => ({ Month: month.label, "Revenue lakh NPR": month.revenue, "Occupancy %": month.occupancy, "Average rate NPR": month.rate }))}
        />
      </PageHeader>
      <SectionCard title="Room revenue by month" description="In lakh rupees">
        <ColumnChart
          data={data.months}
          format={(value) => `${value} L`}
          config={{ revenue: { label: "Revenue, lakh", color: "var(--chart-1)" } }}
        />
      </SectionCard>
      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Occupancy by month">
          <TrendChart
            data={data.months}
            format={(value) => `${value}%`}
            config={{ occupancy: { label: "Occupancy, %", color: "var(--chart-1)" } }}
          />
        </SectionCard>
        <SectionCard title="Average daily rate by month" description="In rupees">
          <TrendChart
            data={data.months}
            format={formatNumber}
            config={{ rate: { label: "Average rate", color: "var(--chart-2)" } }}
          />
        </SectionCard>
        <SectionCard title="How far ahead guests book" description="Share of reservations, last 90 days">
          <BarList items={data.leadTime} />
        </SectionCard>
        <SectionCard title="Where guests come from" description="Room nights, last 90 days" flush>
          <CountriesTable countries={data.countries} />
        </SectionCard>
      </div>
    </Page>
  )
}
