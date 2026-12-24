import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate, formatNumber } from "@/lib/format"

import type { Night } from "../schema"

export function NextNightsTable({ nights }: { nights: Night[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>
            <span className="sr-only">Measure</span>
          </TableHead>
          {nights.map((night) => (
            <TableHead key={night.date} className="text-right">
              {formatDate(night.date, "EEE d")}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody className="tabular-nums">
        <TableRow>
          <TableCell>Rooms sold</TableCell>
          {nights.map((night) => (
            <TableCell key={night.date} className="text-right">
              {night.sold}
            </TableCell>
          ))}
        </TableRow>
        <TableRow>
          <TableCell>Rooms free</TableCell>
          {nights.map((night) => (
            <TableCell
              key={night.date}
              className={
                night.free <= 2
                  ? "text-right font-semibold text-destructive"
                  : "text-right"
              }
            >
              {night.free}
            </TableCell>
          ))}
        </TableRow>
        <TableRow>
          <TableCell>Best rate</TableCell>
          {nights.map((night) => (
            <TableCell key={night.date} className="text-right">
              {formatNumber(night.rate)}
            </TableCell>
          ))}
        </TableRow>
      </TableBody>
    </Table>
  )
}
