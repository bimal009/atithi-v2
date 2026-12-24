import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { addDays, format, parseISO } from "date-fns"
import { countNights, formatDate, formatNpr, formatNumber } from "@/lib/format"

import type { Reservation } from "../schema"

export function FolioTable({ reservation }: { reservation: Reservation }) {
  const nights = countNights(reservation.checkIn, reservation.checkOut)
  const roomPrice = reservation.total / 1.1 / 1.13
  const service = roomPrice * 0.1
  const vat = reservation.total - roomPrice - service

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Item</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: nights }, (_, index) => (
          <TableRow key={index}>
            <TableCell>
              {format(addDays(parseISO(reservation.checkIn), index), "d MMM")}
            </TableCell>
            <TableCell>
              {reservation.room && `Room ${reservation.room}, `}
              {reservation.roomType}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatNumber(roomPrice / nights)}
            </TableCell>
          </TableRow>
        ))}
        <TableRow>
          <TableCell>{formatDate(reservation.checkOut)}</TableCell>
          <TableCell>Service charge 10%</TableCell>
          <TableCell className="text-right tabular-nums">
            {formatNumber(service)}
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell>{formatDate(reservation.checkOut)}</TableCell>
          <TableCell>VAT 13%</TableCell>
          <TableCell className="text-right tabular-nums">
            {formatNumber(vat)}
          </TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell className="text-right tabular-nums">
            {formatNpr(reservation.total)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
