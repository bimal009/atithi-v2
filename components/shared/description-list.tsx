import { cn } from "@/lib/utils"

export function DescriptionList({
  items,
  className,
}: {
  items: [string, React.ReactNode][]
  className?: string
}) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-3", className)}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 text-base font-semibold break-words tabular-nums">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function PriceLines({
  items,
  total,
}: {
  items: [string, React.ReactNode][]
  total?: [string, React.ReactNode]
}) {
  return (
    <dl className="text-sm tabular-nums">
      {items.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 py-1.5">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right">{value}</dd>
        </div>
      ))}
      {total && (
        <div className="mt-1.5 flex justify-between gap-4 border-t pt-2.5 font-semibold">
          <dt>{total[0]}</dt>
          <dd>{total[1]}</dd>
        </div>
      )}
    </dl>
  )
}
