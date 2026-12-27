import { Badge } from "@/components/ui/badge"

type Variant = React.ComponentProps<typeof Badge>["variant"]

const STATUSES = {
  // reservations
  Pending: "warning",
  Confirmed: "info",
  "Checked in": "success",
  "Checked out": "secondary",
  Cancelled: "secondary",
  // rooms
  Available: "success",
  Occupied: "info",
  Reserved: "accent",
  "Out of order": "destructive",
  Dirty: "warning",
  Cleaning: "info",
  Clean: "success",
  Inspected: "success",
  // money
  Paid: "success",
  Partial: "warning",
  Unpaid: "warning",
  Overdue: "destructive",
  Refunded: "secondary",
  Queued: "secondary",
  // work
  Open: "warning",
  "In progress": "info",
  Resolved: "success",
  Urgent: "destructive",
  High: "warning",
  Normal: "secondary",
  // general
  Active: "success",
  Suspended: "destructive",
  Approved: "success",
  Rejected: "destructive",
  Disabled: "destructive",
  Paused: "secondary",
  Draft: "secondary",
  Invited: "warning",
  Live: "success",
  Setup: "warning",
  // connections
  Connected: "success",
  "Not connected": "secondary",
  Verified: "success",
  "Coming soon": "secondary",
  Mapped: "success",
  Unmapped: "destructive",
  Failed: "destructive",
  Retrying: "warning",
  Delivered: "success",
} satisfies Record<string, Variant>

export type Status = keyof typeof STATUSES

export function StatusBadge({ status }: { status: Status }) {
  return <Badge variant={STATUSES[status]}>{status}</Badge>
}

export function SimulatedBadge() {
  return (
    <Badge variant="outline" className="border-dashed text-muted-foreground">
      Simulated
    </Badge>
  )
}
