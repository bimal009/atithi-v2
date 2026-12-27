"use client"

import Link from "next/link"
import { useQueryStates } from "nuqs"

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
import { ExportButton } from "@/components/shared/export-button"
import { FilterSelect, SearchInput } from "@/components/shared/filters"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { formatDate, formatNumber } from "@/lib/format"

import { useReservations } from "@/features/reservations/client/use-reservations"

import { invoiceStatuses } from "../schema"
import { invoiceParams } from "../search-params"

export function InvoicesPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const [params, setParams] = useQueryStates(invoiceParams)
  const { data } = useReservations(propertyId, {
    tab: "All",
    q: params.q,
    source: "All",
    payment: params.status,
    property: "All",
    page: params.page,
  })

  if (!data) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Invoices"
        description="One for every booking, with its booking number."
      >
        <ExportButton
          file="invoices"
          rows={data.items.map((item) => ({ Invoice: item.id, "Billed to": item.guest.name, Total: item.total, Paid: item.paidAmount }))}
        />
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Invoice number or name" value={params.q} onChange={(q) => setParams({ q, page: 1 })} />
        <FilterSelect label="Status" value={params.status} onChange={(status) => setParams({ status, page: 1 })} options={["All", ...invoiceStatuses]} />
      </div>
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Billed to</TableHead>
              <TableHead>Issued</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {data.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <Link href={`${base}/invoices/${item.id}`} className="font-medium text-primary hover:underline">
                    {item.id}
                  </Link>
                </TableCell>
                <TableCell>{item.guest.name}</TableCell>
                <TableCell>{formatDate(item.createdAt, "d MMM yyyy")}</TableCell>
                <TableCell>
                  <StatusBadge
                    status={
                      item.status === "Cancelled"
                        ? "Cancelled"
                        : item.paidAmount >= item.total ? "Paid" : item.paidAmount > 0 ? "Partial" : "Unpaid"
                    }
                  />
                </TableCell>
                <TableCell className="text-right">{formatNumber(item.total)}</TableCell>
              </TableRow>
            ))}
            {data.items.length === 0 && <TableEmpty columns={5} title="No invoices match" onClear={() => setParams(null)} />}
          </TableBody>
        </Table>
        <TablePagination page={params.page} total={data.total} noun="invoices" onPageChange={(page) => setParams({ page })} />
      </Card>
    </Page>
  )
}
