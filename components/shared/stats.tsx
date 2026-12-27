import { ArrowDownRightIcon, ArrowUpRightIcon, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type StatProps = {
  icon?: LucideIcon
  label: string
  value: React.ReactNode
  change?: string
  down?: boolean
  note?: string
}

export function Stat({ icon: Icon, label, value, change, down, note }: StatProps) {
  return (
    <div className="min-w-0">
      {Icon && (
        <span className="mb-3 flex size-9 items-center justify-center rounded-full bg-muted">
          <Icon className="size-4.5 text-primary" />
        </span>
      )}
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
        <p className="text-2xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
          {value}
        </p>
        {(change || note) && (
          <p className="flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground">
            {change && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 font-medium",
                  down ? "text-destructive" : "text-success"
                )}
              >
                {down ? (
                  <ArrowDownRightIcon aria-label="Down" className="size-3.5" />
                ) : (
                  <ArrowUpRightIcon aria-label="Up" className="size-3.5" />
                )}
                {change}
              </span>
            )}
            {note}
          </p>
        )}
      </div>
    </div>
  )
}

export function StatsCard({ items }: { items: StatProps[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] gap-3">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 panel p-4">
          <Stat {...item} />
        </div>
      ))}
    </div>
  )
}
