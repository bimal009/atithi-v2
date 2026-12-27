"use client"

import { useQueryStates } from "nuqs"

import { Card } from "@/components/ui/card"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ExportButton } from "@/components/shared/export-button"
import { TablePagination } from "@/components/shared/table-pagination"

import { useReservations } from "../client/use-reservations"
import { ReservationFilters, ReservationTabs } from "../components/reservation-filters"
import { ReservationsTable } from "../components/reservations-table"
import { reservationParams } from "../search-params"

export function PortfolioReservationsPage() {
  const [filters, setFilters] = useQueryStates(reservationParams)
  const { data } = useReservations(null, filters)

  if (!data) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Reservations"
        description="Bookings from every property."
      >
        <ExportButton
          file="all-reservations"
          label="Export page"
          rows={data.items.map((item) => ({ Booking: item.id, Guest: item.guest.name, "Check-in": item.checkIn, "Check-out": item.checkOut, Status: item.status, "Total NPR": item.total, "Paid NPR": item.paidAmount }))}
        />
      </PageHeader>
      <ReservationTabs counts={data.counts} />
      <ReservationFilters showProperty />
      <Card className="gap-0 py-0">
        <ReservationsTable reservations={data.items} showProperty />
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
