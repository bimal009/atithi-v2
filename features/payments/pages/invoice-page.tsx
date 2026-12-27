"use client"

import { notFound } from "next/navigation"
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
import { useOrganization } from "@/features/organization/client/use-organization"
import { useProperty } from "@/features/properties/client/use-properties"
import { useReservation } from "@/features/reservations/client/use-reservations"

export function InvoicePage({ propertyId, invoiceId }: { propertyId: string; invoiceId: string }) {
  const base = `/properties/${propertyId}`
  const { data: invoice } = useReservation(invoiceId)
  const { data: property } = useProperty(propertyId)
  const { data: organization } = useOrganization()

  if (invoice === null) notFound()
  if (!invoice || !property || !organization) return <PageSkeleton variant="document" />

  const subtotal = invoice.total - invoice.serviceCharge - invoice.vat
  const status =
    invoice.status === "Cancelled"
      ? "Cancelled"
      : invoice.paidAmount >= invoice.total ? "Paid" : invoice.paidAmount > 0 ? "Partial" : "Unpaid"

  return (
    <Page className="mx-auto max-w-3xl">
      <PageHeader
        back={{ href: `${base}/invoices`, label: "Invoices" }}
        title={
          <>
            {invoice.id}
            <StatusBadge status={status} />
          </>
        }
        description={`Issued to ${invoice.guest.name}.`}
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
              {organization.name}
              <br />
              {property.address}
              <br />
              {property.phone}
              <br />
              PAN {organization.panNumber}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xl font-semibold">Invoice</p>
            <p className="mt-1 tabular-nums">{invoice.id}</p>
            <p className="text-muted-foreground tabular-nums">
              {formatDate(invoice.createdAt, "d MMMM yyyy")}
            </p>
          </div>
        </div>
        <DescriptionList
          className="sm:grid-cols-3"
          items={[
            ["Billed to", invoice.guest.name],
            ["Phone", invoice.guest.phone],
            ["Booking", invoice.id],
          ]}
        />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Night</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {invoice.nightlyPrices.map((night) => (
              <TableRow key={night.date}>
                <TableCell>{formatDate(night.date, "d MMM yyyy")}</TableCell>
                <TableCell>
                  {invoice.roomType.name}, {invoice.ratePlanName ?? "room only"}
                </TableCell>
                <TableCell className="text-right">{formatNumber(night.price)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="ml-auto w-full max-w-xs">
          <PriceLines
            items={[
              ["Subtotal", formatNumber(subtotal)],
              ["Service charge", formatNumber(invoice.serviceCharge)],
              ["VAT", formatNumber(invoice.vat)],
            ]}
            total={["Total", formatNpr(invoice.total)]}
          />
          <PriceLines
            items={[
              ["Paid", formatNumber(invoice.paidAmount)],
              ["Balance", formatNumber(invoice.total - invoice.paidAmount)],
            ]}
          />
        </div>
      </Card>
    </Page>
  )
}
