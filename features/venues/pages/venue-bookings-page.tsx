"use client"

import Link from "next/link"
import { CalendarHeartIcon, PartyPopperIcon, PlusIcon } from "lucide-react"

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
import { TwoLine } from "@/components/shared/two-line"
import { usePropertyPath } from "@/hooks/use-property-path"
import { formatDate, formatNpr, plural } from "@/lib/format"

import { useVenueBookings, useVenues } from "../client/use-venues"
import { venueTotal } from "../schema"

export function VenueBookingsPage() {
  const { propertyId, base } = usePropertyPath()
  const { data: venues } = useVenues(propertyId)
  const { data: bookings } = useVenueBookings()

  if (!venues || !bookings) return <PageSkeleton />

  const rows = bookings.flatMap((booking) => {
    const venue = venues.find((item) => item.id === booking.venueId)
    return venue ? [{ booking, venue }] : []
  })

  const newBooking = (
    <Link href={`${base}/venues/bookings/new`} className={buttonVariants()}>
      <PlusIcon />
      New booking
    </Link>
  )

  return (
    <Page>
      <PageHeader title="Venue bookings" description="Weddings, parties and meetings, soonest first.">
        {rows.length > 0 && newBooking}
      </PageHeader>
      {rows.length === 0 ? (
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
              {rows.map(({ booking, venue }) => {
                const total = venueTotal(venue, booking)
                return (
                  <TableRow key={booking.id}>
                    <TableCell>
                      <TwoLine title={booking.customer} description={`${booking.occasion}, +977 ${booking.phone}`} />
                    </TableCell>
                    <TableCell>{venue.name}</TableCell>
                    <TableCell>
                      <TwoLine title={formatDate(booking.date, "d MMM yyyy")} description={booking.hours ? `${booking.slot}, ${plural(booking.hours, "hour")}` : booking.slot} />
                    </TableCell>
                    <TableCell className="text-right">{booking.guests}</TableCell>
                    <TableCell className="text-right">{formatNpr(total)}</TableCell>
                    <TableCell className="text-right">{formatNpr(booking.advance)}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatNpr(Math.max(0, total - booking.advance))}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </Page>
  )
}
