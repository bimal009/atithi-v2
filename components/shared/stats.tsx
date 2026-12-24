import { ArrowDownRightIcon, ArrowUpRightIcon } from "lucide-react"

import { Card } from "@/components/ui/card"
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
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
        {value}
      </p>
      {(change || note) && (
        <p className="mt-1 flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground">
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
    <Card className="grid gap-0 divide-y py-0 sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0">
      {items.map((item) => (
        <div key={item.label} className="p-5">
          <Stat {...item} />
        </div>
      ))}
    </Card>
  )
}
