"use client"

import { notFound, useParams } from "next/navigation"
import { PrinterIcon, SendIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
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
import { DemoButton } from "@/components/shared/demo-button"
import { DescriptionList, PriceLines } from "@/components/shared/description-list"
import { StatusBadge } from "@/components/shared/status-badge"
import { formatDate, formatNpr, formatNumber } from "@/lib/format"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useProperty } from "@/features/properties/client/use-properties"

import { invoiceTotals } from "../api/payments"
import { useInvoice } from "../client/use-payments"

export function InvoicePage() {
  const { propertyId, base } = usePropertyPath()
  const { invoiceId } = useParams<{ invoiceId: string }>()
  const { data: invoice } = useInvoice(invoiceId)
  const { data: property } = useProperty(propertyId)

  if (invoice === null) notFound()
  if (!invoice || !property) return <PageSkeleton />

  const { subtotal, service, vat, total } = invoiceTotals(invoice)

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/invoices`, label: "Invoices" }}
        title={
          <>
            {invoice.id}
            <StatusBadge status={invoice.status} />
          </>
        }
        description={`Issued to ${invoice.billedTo}.`}
      >
        <Button variant="outline" onClick={() => window.print()}>
          <PrinterIcon />
          Print
        </Button>
        <DemoButton variant="default">
          <SendIcon />
          Send to guest
        </DemoButton>
      </PageHeader>
      <Card className="mx-auto w-full max-w-3xl gap-8 p-6 md:p-10">
        <div className="flex flex-wrap justify-between gap-6">
          <div>
            <p className="text-lg font-semibold">{property.name}</p>
            <p className="mt-1 text-muted-foreground">
              Pandey Hospitality Group Pvt. Ltd.
              <br />
              {property.address}
              <br />
              +977 {property.phone}
              <br />
              VAT 609 482 175
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xl font-semibold">Tax invoice</p>
            <p className="mt-1 tabular-nums">{invoice.id}</p>
            <p className="text-muted-foreground tabular-nums">
              {formatDate(invoice.issuedOn, "d MMMM yyyy")}
            </p>
          </div>
        </div>
        <DescriptionList
          className="sm:grid-cols-3"
          items={[
            ["Billed to", invoice.billedTo],
            ["Address", invoice.address],
            ["Booking", invoice.reservationId],
          ]}
        />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Nights</TableHead>
              <TableHead className="text-right">Rate</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            <TableRow>
              <TableCell>{invoice.roomType}, room only</TableCell>
              <TableCell className="text-right">{invoice.nights}</TableCell>
              <TableCell className="text-right">{formatNumber(invoice.rate)}</TableCell>
              <TableCell className="text-right">{formatNumber(subtotal)}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <div className="ml-auto w-full max-w-xs">
          <PriceLines
            items={[
              ["Subtotal", formatNumber(subtotal)],
              ["Service charge 10%", formatNumber(service)],
              ["VAT 13%", formatNumber(vat)],
            ]}
            total={["Total", formatNpr(total)]}
          />
          <PriceLines
            items={[
              ["Paid", formatNumber(invoice.paid)],
              [
                "Balance",
                formatNumber(invoice.status === "Refunded" ? 0 : total - invoice.paid),
              ],
            ]}
          />
        </div>
      </Card>
    </Page>
  )
}
