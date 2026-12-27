"use client"

import Link from "next/link"
import { CalendarHeartIcon, PartyPopperIcon, PlusIcon } from "lucide-react"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { TwoLine } from "@/components/shared/two-line"
import { formatDate, formatNpr, plural } from "@/lib/format"
import { Can } from "@/features/member/components/can"

import { useVenueBookings, useVenues } from "../client/use-venues"

export function VenueBookingsPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const [params, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: venues } = useVenues(propertyId)
  const { data: bookings } = useVenueBookings(propertyId, { q: params.q, page: String(params.page) })

  if (!venues || !bookings) return <PageSkeleton />

  const empty = bookings.total === 0 && !params.q

  const newBooking = (
    <Can part="bookings">
      <Link href={`${base}/venues/bookings/new`} className={buttonVariants()}>
        <PlusIcon />
        New booking
      </Link>
    </Can>
  )

  return (
    <Page>
      <PageHeader title="Venue bookings" description="Weddings, parties and meetings, soonest first.">
        {!empty && newBooking}
      </PageHeader>
      {empty ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {venues.length === 0 ? <PartyPopperIcon /> : <CalendarHeartIcon />}
            </EmptyMedia>
            <EmptyTitle>{venues.length === 0 ? "Add a venue first" : "No bookings yet"}</EmptyTitle>
            <EmptyDescription>
              {venues.length === 0
                ? "You need a hall or lawn before you can take a booking for it."
                : "When someone books a hall, it shows here with the date and what is left to pay."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {venues.length === 0 ? (
              <Link href={`${base}/venues`} className={buttonVariants()}>
                Go to venues
              </Link>
            ) : (
              newBooking
            )}
          </EmptyContent>
        </Empty>
      ) : (
        <>
        <SearchInput placeholder="Customer, phone, venue or ID" value={params.q} onChange={(q) => setParams({ q, page: 1 })} />
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Venue</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Guests</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Advance</TableHead>
                <TableHead className="text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="tabular-nums">
              {bookings.items.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell>
                      <TwoLine title={booking.customer} description={`${booking.occasion}, +977 ${booking.phone}`} />
                    </TableCell>
                    <TableCell>{booking.venue.name}</TableCell>
                    <TableCell>
                      <TwoLine title={formatDate(booking.date, "d MMM yyyy")} description={booking.hours ? `${booking.slot}, ${plural(booking.hours, "hour")}` : booking.slot} />
                    </TableCell>
                    <TableCell className="text-right">{booking.guests}</TableCell>
                    <TableCell className="text-right">{formatNpr(booking.total)}</TableCell>
                    <TableCell className="text-right">{formatNpr(booking.advance)}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatNpr(Math.max(0, booking.total - booking.advance))}
                    </TableCell>
                  </TableRow>
              ))}
              {bookings.items.length === 0 && <TableEmpty columns={7} title="No bookings match" onClear={() => setParams(null)} />}
            </TableBody>
          </Table>
          <TablePagination page={params.page} total={bookings.total} noun="bookings" onPageChange={(page) => setParams({ page })} />
        </Card>
        </>
      )}
    </Page>
  )
}
