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
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { formatDate, formatNpr, formatNumber } from "@/lib/format"
import { usePropertyPath } from "@/hooks/use-property-path"

import { usePayments } from "../client/use-payments"
import { RecordPaymentDialog } from "../components/record-payment-dialog"
import { paymentMethods, paymentStatuses } from "../schema"
import { paymentParams } from "../search-params"

export function PaymentsPage() {
  const { base } = usePropertyPath()
  const [params, setParams] = useQueryStates(paymentParams)
  const { data } = usePayments()

  if (!data) return <PageSkeleton />

  const matches = data.payments.filter(
    (payment) =>
      `${payment.guest} ${payment.id} ${payment.reservationId}`
        .toLowerCase()
        .includes(params.q.toLowerCase()) &&
      (params.method === "All" || payment.method === params.method) &&
      (params.status === "All" || payment.status === params.status)
  )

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
            {formatNpr(data.toCollect)}
          </p>
          <p className="mt-1 mb-4 text-sm text-muted-foreground">
            {formatNpr(data.dueToday)} is due today.
          </p>
          <DemoButton>Send reminders</DemoButton>
        </SectionCard>
        <SectionCard title="Received by method, 1 to 23 Dec">
          <BarList items={data.byMethod} />
        </SectionCard>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Guest, booking or payment ID" value={params.q} onChange={(q) => setParams({ q })} />
        <FilterSelect label="Method" value={params.method} onChange={(method) => setParams({ method })} options={["All", ...paymentMethods]} />
        <FilterSelect label="Status" value={params.status} onChange={(status) => setParams({ status })} options={["All", ...paymentStatuses]} />
      </div>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Payment</TableHead>
              <TableHead>Guest</TableHead>
              <TableHead>Booking</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Received</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {matches.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell>{payment.id}</TableCell>
                <TableCell className="font-medium">{payment.guest}</TableCell>
                <TableCell>
                  <Link href={`${base}/reservations/${payment.reservationId}`} className="font-medium text-primary hover:underline">
                    {payment.reservationId}
                  </Link>
                </TableCell>
                <TableCell>{payment.method}</TableCell>
                <TableCell>{formatDate(payment.receivedAt, "d MMM, HH:mm")}</TableCell>
                <TableCell>
                  <StatusBadge status={payment.status} />
                </TableCell>
                <TableCell className="text-right">
                  {payment.status === "Refunded" && "- "}
                  {formatNumber(payment.amount)}
                </TableCell>
              </TableRow>
            ))}
            {matches.length === 0 && <TableEmpty columns={7} title="No payments match" onClear={() => setParams(null)} />}
          </TableBody>
        </Table>
      </Card>
    </Page>
  )
}
