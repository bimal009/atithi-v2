"use client"

import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { CREDIT_RATES } from "@/features/plans/api/plans"
import { formatDate, formatNumber } from "@/lib/format"

import { useAdminLedger, useDeleteLedgerEntry } from "../client/use-admin"

export function AdminLedgerPage() {
  const [{ q, page }, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: rows } = useAdminLedger({ q, page: String(page) })
  const remove = useDeleteLedgerEntry()

  if (!rows) return <PageSkeleton />

  return (
    <Page>
      <PageHeader title="Credit ledger" description="Every time credits were spent. Deleting an entry gives the credits back." />
      <SearchInput placeholder="Hotel name" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hotel</TableHead>
              <TableHead>Property</TableHead>
              <TableHead>Used for</TableHead>
              <TableHead className="text-right">Credits</TableHead>
              <TableHead>When</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.organization.name}</TableCell>
                <TableCell>{item.property?.name ?? "-"}</TableCell>
                <TableCell>{CREDIT_RATES[item.use].use}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(item.credits)}</TableCell>
                <TableCell>{formatDate(item.createdAt, "d MMM yyyy, h:mm a")}</TableCell>
                <TableCell className="text-right">
                  <ConfirmDialog
                    title="Delete this entry?"
                    description={`${item.credits} credits go back to ${item.organization.name}.`}
                    confirm="Delete"
                    onConfirm={() => remove.mutate(item.id)}
                    variant="outline"
                    size="sm"
                    disabled={remove.isPending}
                  >
                    Delete
                  </ConfirmDialog>
                </TableCell>
              </TableRow>
            ))}
            {rows.items.length === 0 && <TableEmpty columns={6} title="Nothing here yet" />}
          </TableBody>
        </Table>
        <TablePagination page={page} total={rows.total} noun="entries" onPageChange={(value) => setParams({ page: value })} />
      </Card>
    </Page>
  )
}
