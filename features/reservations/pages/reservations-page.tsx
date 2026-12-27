"use client"

import Link from "next/link"
import { PlusIcon } from "lucide-react"
import { useQueryStates } from "nuqs"

import { Card } from "@/components/ui/card"
import { buttonVariants } from "@/components/ui/button"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ExportButton } from "@/components/shared/export-button"
import { TablePagination } from "@/components/shared/table-pagination"
import { Can } from "@/features/member/components/can"

import { useReservations } from "../client/use-reservations"
import { ReservationFilters, ReservationTabs } from "../components/reservation-filters"
import { ReservationsTable } from "../components/reservations-table"
import { reservationParams } from "../search-params"

export function ReservationsPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const [filters, setFilters] = useQueryStates(reservationParams)
  const { data } = useReservations(propertyId, filters)

  if (!data) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Reservations"
        description="Every booking for this property. Website bookings appear here on their own."
      >
        <ExportButton
          file="reservations"
          label="Export page"
          rows={data.items.map((item) => ({ Booking: item.id, Guest: item.guest.name, "Check-in": item.checkIn, "Check-out": item.checkOut, Status: item.status, "Total NPR": item.total, "Paid NPR": item.paidAmount }))}
        />
        <Can part="bookings">
          <Link data-ph-capture-attribute-button="new_reservation" href={`${base}/reservations/new`} className={buttonVariants()}>
            <PlusIcon />
            New reservation
          </Link>
        </Can>
      </PageHeader>
      <ReservationTabs counts={data.counts} />
      <ReservationFilters />
      <Card className="gap-0 py-0">
        <ReservationsTable reservations={data.items} />
        <TablePagination
          page={filters.page}
          total={data.total}
          noun="reservations"
          onPageChange={(page) => setFilters({ page })}
        />
      </Card>
    </Page>
  )
}
