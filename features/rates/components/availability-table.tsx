import { Fragment } from "react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate, formatNumber } from "@/lib/format"
import type { SampleRoomType } from "@/features/room-type/schema"

import type { AvailabilityDay } from "../schema"

export function AvailabilityTable({
  roomTypes,
  availability,
}: {
  roomTypes: SampleRoomType[]
  availability: Record<string, AvailabilityDay[]>
}) {
  const days = Object.values(availability)[0]

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>
            <span className="sr-only">Room type</span>
          </TableHead>
          {days.map((day) => (
            <TableHead key={day.date} className="px-2 text-right">
              {formatDate(day.date, "EEE")}
              <span className="block font-semibold text-foreground">
                {formatDate(day.date)}
              </span>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody className="tabular-nums">
        {roomTypes
          .filter((type) => availability[type.id])
          .map((type) => (
            <Fragment key={type.id}>
              <TableRow className="border-0 bg-muted">
                <TableCell className="font-semibold">{type.name}</TableCell>
                {availability[type.id].map((day) => (
                  <TableCell
                    key={day.date}
                    className={
                      day.free
                        ? "text-right font-semibold"
                        : "text-right font-semibold text-destructive"
                    }
                  >
                    {day.free || "Full"}
                  </TableCell>
                ))}
              </TableRow>
              <TableRow className="border-0">
                <TableCell className="text-muted-foreground">Price</TableCell>
                {availability[type.id].map((day) => (
                  <TableCell key={day.date} className="px-2 text-right">
                    {formatNumber(day.price)}
                  </TableCell>
                ))}
              </TableRow>
              <TableRow>
                <TableCell className="text-muted-foreground">Minimum stay</TableCell>
                {availability[type.id].map((day) => (
                  <TableCell key={day.date} className="px-2 text-right">
                    {day.minNights}
                  </TableCell>
                ))}
              </TableRow>
            </Fragment>
          ))}
      </TableBody>
    </Table>
  )
}
