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
import { BarList } from "@/components/shared/charts"
import { DemoButton } from "@/components/shared/demo-button"
import { FilterSelect, SearchInput } from "@/components/shared/filters"
import { SectionCard } from "@/components/shared/section-card"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { formatDate, formatNpr, formatNumber, todayDate } from "@/lib/format"
import { paymentMethods } from "@/features/reservations/schema"

import { usePayments } from "../client/use-payments"
import { RecordPaymentDialog } from "../components/record-payment-dialog"
import { paymentParams } from "../search-params"

export function PaymentsPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const [params, setParams] = useQueryStates(paymentParams)
  const { data } = usePayments(propertyId, { q: params.q, method: params.method, page: String(params.page) })

  if (!data) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Payments"
        description="Payments your team has recorded: cash, card and wallet QR."
      >
        <RecordPaymentDialog />
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <SectionCard title="Still to collect">
          <p className="text-3xl font-semibold tracking-tight tabular-nums">
            {formatNpr(data.totals.toCollect)}
          </p>
          <p className="mt-1 mb-4 text-sm text-muted-foreground">
            {formatNpr(data.totals.dueToday)} is due today.
          </p>
          <DemoButton>Send reminders</DemoButton>
        </SectionCard>
        <SectionCard title={`Received by method in ${formatDate(todayDate(), "MMMM")}`}>
          <BarList
            items={paymentMethods.map((method) => ({
              label: method,
              value: data.totals[method],
              text: formatNumber(data.totals[method]),
            }))}
          />
        </SectionCard>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Guest, booking or payment ID" value={params.q} onChange={(q) => setParams({ q, page: 1 })} />
        <FilterSelect label="Method" value={params.method} onChange={(method) => setParams({ method: method as typeof params.method, page: 1 })} options={["All", ...paymentMethods]} />
      </div>
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Payment</TableHead>
              <TableHead>Guest</TableHead>
              <TableHead>Booking</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Received</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {data.items.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell>{payment.id.slice(0, 8)}</TableCell>
                <TableCell className="font-medium">{payment.reservation.guest.name}</TableCell>
                <TableCell>
                  <Link href={`${base}/reservations/${payment.reservationId}`} className="font-medium text-primary hover:underline">
                    {payment.reservationId}
                  </Link>
                </TableCell>
                <TableCell>{payment.method}</TableCell>
                <TableCell>{formatDate(payment.createdAt, "d MMM, HH:mm")}</TableCell>
                <TableCell className="text-right">{formatNumber(payment.amount)}</TableCell>
              </TableRow>
            ))}
            {data.items.length === 0 && <TableEmpty columns={6} title="No payments match" onClear={() => setParams(null)} />}
          </TableBody>
        </Table>
        <TablePagination page={params.page} total={data.total} noun="payments" onPageChange={(page) => setParams({ page })} />
      </Card>
    </Page>
  )
}
