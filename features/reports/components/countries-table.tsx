import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import type { Report } from "../api/reports"

export function CountriesTable({ countries }: { countries: Report["countries"] }) {
  const total = countries.reduce((sum, row) => sum + row.nights, 0)

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nationality</TableHead>
          <TableHead className="text-right">Nights</TableHead>
          <TableHead className="text-right">Average stay</TableHead>
          <TableHead className="text-right">Share</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="tabular-nums">
        {countries.map((row) => (
          <TableRow key={row.country}>
            <TableCell>{row.country}</TableCell>
            <TableCell className="text-right">{row.nights}</TableCell>
            <TableCell className="text-right">{(row.nights / row.stays).toFixed(1)} nights</TableCell>
            <TableCell className="text-right">{Math.round((row.nights / total) * 100)}%</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
