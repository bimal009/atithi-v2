import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate, formatNpr, formatNumber } from "@/lib/format"

import type { ReservationDetail } from "../api/reservations"

export function FolioTable({ reservation }: { reservation: ReservationDetail }) {
  const charges = [
    ["Service charge 10%", reservation.serviceCharge],
    ["VAT 13%", reservation.vat],
  ] as const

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
        {reservation.nightlyPrices.map((night) => (
          <TableRow key={night.date}>
            <TableCell>{formatDate(night.date)}</TableCell>
            <TableCell>
              Room {reservation.room.number}, {reservation.roomType.name}
            </TableCell>
            <TableCell className="text-right tabular-nums">{formatNumber(night.price)}</TableCell>
          </TableRow>
        ))}
        {charges
          .filter(([, amount]) => amount > 0)
          .map(([label, amount]) => (
            <TableRow key={label}>
              <TableCell>{formatDate(reservation.checkOut)}</TableCell>
              <TableCell>{label}</TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(amount)}</TableCell>
            </TableRow>
          ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell className="text-right tabular-nums">{formatNpr(reservation.total)}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
