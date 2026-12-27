"use client"

import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"

type ChartProps = {
  data: Record<string, string | number>[]
  config: ChartConfig
  format?: (value: number) => string
  className?: string
}

// Every chart uses "label" for the x axis and one key per series in the config.
export function ColumnChart({ data, config, format, className }: ChartProps) {
  return (
    <ChartContainer config={config} className={cn("aspect-auto h-64 w-full", className)}>
      <BarChart data={data} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
        <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={format} />
        <ChartTooltip content={<ChartTooltipContent />} />
        {Object.keys(config).map((key) => (
          <Bar key={key} dataKey={key} fill={`var(--color-${key})`} radius={[6, 6, 0, 0]} maxBarSize={28} isAnimationActive={false} />
        ))}
      </BarChart>
    </ChartContainer>
  )
}

export function TrendChart({ data, config, format, className }: ChartProps) {
  const keys = Object.keys(config)
  return (
    <ChartContainer config={config} className={cn("aspect-auto h-64 w-full", className)}>
      <AreaChart data={data} accessibilityLayer margin={{ right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
        <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={format} />
        <ChartTooltip content={<ChartTooltipContent />} />
        {keys.length > 1 && <ChartLegend content={<ChartLegendContent />} />}
        {keys.map((key) => (
          <Area key={key} dataKey={key} stroke={`var(--color-${key})`} strokeWidth={2} fill={`var(--color-${key})`} fillOpacity={0.08} type="monotone" isAnimationActive={false} />
        ))}
      </AreaChart>
    </ChartContainer>
  )
}

export function BarList({
  items,
}: {
  items: { label: string; value: number; text: string }[]
}) {
  const max = Math.max(...items.map((item) => item.value))
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => (
        <li
          key={item.label}
          className="grid grid-cols-[minmax(5rem,11rem)_minmax(0,1fr)_auto] items-center gap-3 text-sm"
        >
          <span className="truncate">{item.label}</span>
          <span
            className="h-3 rounded-full bg-chart-1"
            style={{ width: `${(item.value / max) * 100}%` }}
          />
          <span className="text-right font-medium tabular-nums">{item.text}</span>
        </li>
      ))}
    </ul>
  )
}
