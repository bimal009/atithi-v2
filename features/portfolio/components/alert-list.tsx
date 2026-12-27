import Link from "next/link"
import { ClockIcon, TriangleAlertIcon } from "lucide-react"

import { plural } from "@/lib/format"

import type { Portfolio } from "../api/portfolio"

export function AlertList({ alerts }: { alerts: Portfolio["alerts"] }) {
  if (alerts.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing needs attention.</p>
  }

  return (
    <ul className="divide-y">
      {alerts.map((alert) => (
        <li key={alert.kind + alert.propertyId} className="flex gap-3 py-3 first:pt-0 last:pb-0">
          {alert.kind === "payment" ? (
            <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
          ) : (
            <ClockIcon className="mt-0.5 size-4 shrink-0 text-warning" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">
              {alert.kind === "payment"
                ? `${plural(alert.count, "guest")} leaving today still to pay`
                : `${plural(alert.count, "booking request")} to answer`}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{alert.property}</p>
          </div>
          <Link
            href={`/properties/${alert.propertyId}?tab=${alert.kind === "payment" ? "Leaving" : "Requests"}`}
            className="text-xs font-medium text-primary hover:underline"
          >
            Review
          </Link>
        </li>
      ))}
    </ul>
  )
}
