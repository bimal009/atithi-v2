import { ArrowDownRightIcon, ArrowUpRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type StatProps = {
  label: string
  value: React.ReactNode
  change?: string
  down?: boolean
  note?: string
}

export function Stat({ label, value, change, down, note }: StatProps) {
  return (
    <div className="min-w-0">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-2xl font-bold 2xl:text-3xl tracking-tight whitespace-nowrap tabular-nums">
        {value}
      </p>
      {(change || note) && (
        <p className="mt-1.5 flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
          {change && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium",
                down ? "text-destructive" : "text-success"
              )}
            >
              {down ? (
                <ArrowDownRightIcon className="size-3.5" />
              ) : (
                <ArrowUpRightIcon className="size-3.5" />
              )}
              {change}
            </span>
          )}
          {note}
        </p>
      )}
    </div>
  )
}

export function StatsCard({ items }: { items: StatProps[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none sm:gap-4">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 panel p-4 max-sm:odd:last:col-span-2 md:p-5">
          <Stat {...item} />
        </div>
      ))}
    </div>
  )
}
