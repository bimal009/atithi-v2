"use client"

import { parseAsStringLiteral, useQueryState } from "nuqs"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TrendChart } from "@/components/shared/charts"
import { FilterSelect } from "@/components/shared/filters"
import { SectionCard } from "@/components/shared/section-card"
import { formatDate, formatNumber, todayDate } from "@/lib/format"
import { ChartNoAxesColumnIcon } from "lucide-react"

import type { Dashboard } from "../api/dashboard"

const METRICS = {
  sold: { label: "Rooms sold", color: "var(--chart-3)" },
  revenue: { label: "Room revenue (NPR)", color: "var(--chart-3)" },
}
const metrics = ["sold", "revenue"] as const
const ranges = ["Next 14 days", "Last 14 days"] as const

export function OccupancyCard({ nights }: { nights: Dashboard["nights"] }) {
  const [metric, setMetric] = useQueryState("chart", parseAsStringLiteral(metrics).withDefault("sold"))
  const [range, setRange] = useQueryState("range", parseAsStringLiteral(ranges).withDefault("Next 14 days"))
  const today = todayDate()

  return (
    <SectionCard
      icon={ChartNoAxesColumnIcon}
      title="Occupancy"
      description="Rooms sold and room revenue for each night"
      action={
        <FilterSelect label="Show" value={range} onChange={(value) => setRange(value as typeof range)} options={ranges} />
      }
    >
      <Tabs value={metric} onValueChange={(value) => setMetric(value)} className="mb-4">
        <TabsList>
          <TabsTrigger value="sold">Rooms sold</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
        </TabsList>
      </Tabs>
      <TrendChart
        data={nights
          .filter((night) => (range === "Next 14 days" ? night.date >= today : night.date <= today))
          .map((night) => ({ label: formatDate(night.date, "d MMM"), [metric]: night[metric] }))}
        config={{ [metric]: METRICS[metric] }}
        format={formatNumber}
      />
    </SectionCard>
  )
}
