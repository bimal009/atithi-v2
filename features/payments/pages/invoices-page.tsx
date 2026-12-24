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
import { formatDate, formatNumber } from "@/lib/format"
import { usePropertyPath } from "@/hooks/use-property-path"

import { invoiceTotals } from "../api/payments"
import { useInvoices } from "../client/use-payments"
import { invoiceStatuses } from "../schema"
import { invoiceParams } from "../search-params"

export function InvoicesPage() {
  const { base } = usePropertyPath()
  const [params, setParams] = useQueryStates(invoiceParams)
  const { data: invoices } = useInvoices()

  if (!invoices) return <PageSkeleton />

  const matches = invoices.filter(
    (invoice) =>
      `${invoice.id} ${invoice.billedTo}`.toLowerCase().includes(params.q.toLowerCase()) &&
      (params.status === "All" || invoice.status === params.status)
  )

  return (
    <Page>
      <PageHeader
        title="Invoices"
        description="Numbered in order for fiscal year 2083/84. An issued invoice cannot be edited, only credited."
      >
        <ExportButton
          file="invoices"
          rows={matches.map((invoice) => ({ Invoice: invoice.id, "Billed to": invoice.billedTo, Status: invoice.status }))}
        />
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Invoice number or name" value={params.q} onChange={(q) => setParams({ q })} />
        <FilterSelect label="Status" value={params.status} onChange={(status) => setParams({ status })} options={["All", ...invoiceStatuses]} />
      </div>
      <Card className="py-0">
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
            {matches.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>
                  <Link href={`${base}/invoices/${invoice.id}`} className="font-medium text-primary hover:underline">
                    {invoice.id}
                  </Link>
                </TableCell>
                <TableCell>{invoice.billedTo}</TableCell>
                <TableCell>{formatDate(invoice.issuedOn, "d MMM yyyy")}</TableCell>
                <TableCell>
                  <StatusBadge status={invoice.status} />
                </TableCell>
                <TableCell className="text-right">
                  {formatNumber(invoiceTotals(invoice).total)}
                </TableCell>
              </TableRow>
            ))}
            {matches.length === 0 && <TableEmpty columns={5} title="No invoices match" onClear={() => setParams(null)} />}
          </TableBody>
        </Table>
      </Card>
    </Page>
  )
}
