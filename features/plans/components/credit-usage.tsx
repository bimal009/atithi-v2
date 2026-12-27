"use client"

import { parseAsInteger, useQueryState } from "nuqs"

import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { formatDate } from "@/lib/format"

import { CREDIT_RATES } from "../api/plans"
import { useCreditUsage } from "../client/use-subscriptions"

export function CreditUsage() {
  const [page, setPage] = useQueryState("creditPage", parseAsInteger.withDefault(1))
  const { data: usage } = useCreditUsage(page)

  if (!usage) return null

  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Used for</TableHead>
            <TableHead>Property</TableHead>
            <TableHead>When</TableHead>
            <TableHead className="text-right">Credits</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {usage.items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{CREDIT_RATES[item.use].use}</TableCell>
              <TableCell>{item.property?.name ?? "Deleted property"}</TableCell>
              <TableCell className="tabular-nums">{formatDate(item.createdAt, "d MMM yyyy, HH:mm")}</TableCell>
              <TableCell className="text-right tabular-nums">{item.credits}</TableCell>
            </TableRow>
          ))}
          {usage.items.length === 0 && <TableEmpty columns={4} title="No credits used yet" />}
        </TableBody>
      </Table>
      <TablePagination page={page} total={usage.total} noun="uses" onPageChange={setPage} />
    </Card>
  )
}
