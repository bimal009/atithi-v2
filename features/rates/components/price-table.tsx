import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate, formatNumber } from "@/lib/format"

export function PriceTable({
  roomTypes,
  dates,
}: {
  roomTypes: { id: string; name: string; basePrice: number; prices: { date: string; price: number }[] }[]
  dates: string[]
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Room type</TableHead>
          {dates.map((date) => (
            <TableHead key={date} className="px-2 text-right">
              {formatDate(date, "EEE")}
              <span className="block font-semibold text-foreground">{formatDate(date)}</span>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody className="tabular-nums">
        {roomTypes.map((type) => (
          <TableRow key={type.id}>
            <TableCell className="font-medium">{type.name}</TableCell>
            {dates.map((date) => {
              const set = type.prices.find((item) => item.date === date)
              return (
                <TableCell
                  key={date}
                  className={set ? "px-2 text-right font-semibold text-primary" : "px-2 text-right text-muted-foreground"}
                >
                  {formatNumber(set?.price ?? type.basePrice)}
                </TableCell>
              )
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
