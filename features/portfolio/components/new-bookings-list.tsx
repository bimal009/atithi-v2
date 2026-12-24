import { UserAvatar } from "@/components/shared/user-avatar"
import { CHANNELS } from "@/lib/constants"
import { formatNpr } from "@/lib/format"

import type { NewBooking } from "../schema"

export function NewBookingsList({ bookings }: { bookings: NewBooking[] }) {
  if (bookings.length === 0) {
    return <p className="text-sm text-muted-foreground">No new bookings.</p>
  }

  return (
    <ul className="flex flex-col gap-4">
      {bookings.map((booking) => (
        <li key={booking.id} className="flex items-center gap-3">
          <UserAvatar name={booking.guest} className="size-10" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{booking.guest}</p>
            <p className="truncate text-xs text-muted-foreground">
              {booking.stay}, {booking.property}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium tabular-nums">{formatNpr(booking.total)}</p>
            <p className="text-xs text-muted-foreground">
              {CHANNELS[booking.channel].name}, {booking.time}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
