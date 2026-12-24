import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export function CountriesTable({
  countries,
}: {
  countries: { country: string; nights: number; average: string; share: string }[]
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Country</TableHead>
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
            <TableCell className="text-right">{row.average}</TableCell>
            <TableCell className="text-right">{row.share}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
