import Link from "next/link"
import { CircleAlertIcon, ClockIcon, TriangleAlertIcon } from "lucide-react"

import type { PortfolioAlert } from "../schema"

const ICONS = {
  danger: <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-destructive" />,
  warning: <ClockIcon className="mt-0.5 size-4 shrink-0 text-warning" />,
  normal: <CircleAlertIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />,
}

export function AlertList({ alerts }: { alerts: PortfolioAlert[] }) {
  if (alerts.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing needs attention.</p>
  }

  return (
    <ul className="divide-y">
      {alerts.map((alert) => (
        <li key={alert.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
          {ICONS[alert.tone]}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{alert.title}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{alert.description}</p>
          </div>
          <Link href={alert.href} className="text-xs font-medium text-primary hover:underline">
            {alert.action}
          </Link>
        </li>
      ))}
    </ul>
  )
}
