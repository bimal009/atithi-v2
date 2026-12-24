import Link from "next/link"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { formatDate } from "@/lib/format"

import type { RoomRow } from "../api/rooms"

export function RoomsTable({ rooms, base }: { rooms: RoomRow[]; base: string }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Room</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Guest</TableHead>
          <TableHead>Until</TableHead>
          <TableHead>Housekeeping</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rooms.map((room) => (
          <TableRow key={room.number}>
            <TableCell className="font-semibold tabular-nums">{room.number}</TableCell>
            <TableCell>{room.type}</TableCell>
            <TableCell>
              <StatusBadge status={room.status} />
            </TableCell>
            <TableCell>
              {room.reservationId ? (
                <Link
                  href={`${base}/reservations/${room.reservationId}`}
                  className="font-medium hover:underline"
                >
                  {room.guest}
                </Link>
              ) : room.note ? (
                <Link href={`${base}/maintenance`} className="hover:underline">
                  {room.note}
                </Link>
              ) : (
                <span className="text-muted-foreground">Nobody</span>
              )}
            </TableCell>
            <TableCell className="tabular-nums">
              {room.until ? formatDate(room.until) : "-"}
            </TableCell>
            <TableCell>
              <StatusBadge status={room.cleaning} />
            </TableCell>
          </TableRow>
        ))}
        {rooms.length === 0 && <TableEmpty columns={6} title="No rooms match" />}
      </TableBody>
    </Table>
  )
}
