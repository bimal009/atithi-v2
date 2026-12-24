import Link from "next/link"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ChannelLabel } from "@/components/shared/channel-label"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { TwoLine } from "@/components/shared/two-line"
import { countNights, formatDate, formatNumber, plural } from "@/lib/format"

import type { getReservations } from "../api/reservations"

type Rows = Awaited<ReturnType<typeof getReservations>>["items"]

export function ReservationsTable({
  reservations,
  showProperty,
}: {
  reservations: Rows
  showProperty?: boolean
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Guest</TableHead>
          {showProperty && <TableHead>Property</TableHead>}
          <TableHead>Stay</TableHead>
          <TableHead>Room</TableHead>
          <TableHead>Source</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead className="text-right">Due</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {reservations.map((item) => (
          <TableRow key={item.id}>
            <TableCell>
              <TwoLine
                title={
                  <Link
                    href={`/properties/${item.propertyId}/reservations/${item.id}`}
                    className="hover:underline"
                  >
                    {item.guest}
                  </Link>
                }
                description={item.id}
              />
            </TableCell>
            {showProperty && (
              <TableCell>
                <TwoLine
                  title={item.property.name}
                  description={item.property.province}
                />
              </TableCell>
            )}
            <TableCell>
              <TwoLine
                title={`${formatDate(item.checkIn)} to ${formatDate(item.checkOut)}`}
                description={`${plural(countNights(item.checkIn, item.checkOut), "night")}, ${plural(item.adults, "adult")}`}
              />
            </TableCell>
            <TableCell>
              <TwoLine
                title={item.room ? `Room ${item.room}` : "Not assigned"}
                description={item.roomType}
              />
            </TableCell>
            <TableCell>
              <ChannelLabel channel={item.channel} />
            </TableCell>
            <TableCell>
              <StatusBadge status={item.status} />
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatNumber(item.total)}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {item.status === "Cancelled"
                ? "-"
                : formatNumber(item.total - item.paid)}
            </TableCell>
          </TableRow>
        ))}
        {reservations.length === 0 && (
          <TableEmpty
            columns={showProperty ? 8 : 7}
            title="No reservations match"
          />
        )}
      </TableBody>
    </Table>
  )
}
