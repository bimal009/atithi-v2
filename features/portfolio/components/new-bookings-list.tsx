import { formatDistanceToNow } from "date-fns"
import Link from "next/link"

import { UserAvatar } from "@/components/shared/user-avatar"
import { formatDate, formatNpr } from "@/lib/format"

import type { Portfolio } from "../api/portfolio"

export function NewBookingsList({ bookings }: { bookings: Portfolio["newBookings"] }) {
  if (bookings.length === 0) {
    return <p className="text-sm text-muted-foreground">No new bookings.</p>
  }

  return (
    <ul className="flex flex-col gap-4">
      {bookings.map((booking) => (
        <li key={booking.id} className="flex items-center gap-3">
          <UserAvatar name={booking.guest} className="size-10" />
          <div className="min-w-0 flex-1">
            <Link href={`/properties/${booking.propertyId}/reservations/${booking.id}`} className="block truncate text-sm font-medium hover:underline">
              {booking.guest}
            </Link>
            <p className="truncate text-xs text-muted-foreground">
              {formatDate(booking.checkIn, "d MMM")} to {formatDate(booking.checkOut, "d MMM")}, {booking.property}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium tabular-nums">{formatNpr(booking.total)}</p>
            <p className="text-xs text-muted-foreground">
              {booking.source}, {formatDistanceToNow(new Date(booking.createdAt), { addSuffix: true })}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
