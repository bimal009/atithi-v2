import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusBadge } from "@/components/shared/status-badge"

export function RecordsTable({
  records,
  status,
}: {
  records: { type: string; name: string; value: string }[]
  status: "Verified" | "Pending"
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Type</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Points to</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {records.map((record) => (
          <TableRow key={record.type + record.name}>
            <TableCell className="font-medium">{record.type}</TableCell>
            <TableCell className="font-mono text-xs">{record.name}</TableCell>
            <TableCell className="font-mono text-xs">{record.value}</TableCell>
            <TableCell>
              <StatusBadge status={status} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
