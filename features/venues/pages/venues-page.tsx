"use client"

import Image from "next/image"
import { PencilIcon, PlusIcon, UsersIcon } from "lucide-react"
import { parseAsString, useQueryState } from "nuqs"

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
import { SectionCard } from "@/components/shared/section-card"
import { TwoLine } from "@/components/shared/two-line"
import { formatDate, formatNpr } from "@/lib/format"

import { useVenueBookings, useVenues } from "../client/use-venues"
import { BookingFormDialog } from "../components/booking-form-dialog"
import { VenueFormDialog } from "../components/venue-form-dialog"

export function VenuesPage() {
  const { data: venues } = useVenues()
  const { data: bookings } = useVenueBookings()
  // "new" or a venue id while the venue dialog is open, "booking" for a booking.
  const [edit, setEdit] = useQueryState("edit", parseAsString)

  if (!venues || !bookings) return <PageSkeleton />

  const editing = venues.find((venue) => venue.id === edit)

  return (
    <Page>
      <PageHeader title="Venues" description="Halls and lawns for weddings, parties and meetings.">
        <Button variant="outline" onClick={() => setEdit("new")}>
          <PlusIcon />
          Add venue
        </Button>
        <Button onClick={() => setEdit("booking")}>
          <PlusIcon />
          New booking
        </Button>
      </PageHeader>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {venues.map((venue) => (
          <li key={venue.id}>
            <Card className="h-full gap-0 p-2.5">
              <Image src={venue.image} alt="" width={640} height={360} className="aspect-16/9 w-full rounded-lg object-cover" />
              <div className="flex flex-1 flex-col gap-1 px-1.5 py-3">
                <h2 className="truncate font-semibold">{venue.name}</h2>
                <p className="line-clamp-2 text-sm text-muted-foreground">{venue.description}</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                  <UsersIcon className="size-4" />
                  Up to {venue.capacity} guests
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 border-t px-1.5 pt-2.5">
                <p className="text-sm">
                  <span className="font-semibold tabular-nums">{formatNpr(venue.price)}</span>{" "}
                  <span className="text-muted-foreground">{venue.priceUnit.toLowerCase()}</span>
                </p>
                <Button variant="ghost" size="sm" aria-label={`Edit ${venue.name}`} onClick={() => setEdit(venue.id)}>
                  <PencilIcon />
                  Edit
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <SectionCard title="Hall bookings" description="Soonest first" flush>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Venue</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Guests</TableHead>
              <TableHead className="text-right">Advance</TableHead>
              <TableHead className="text-right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((booking) => {
              const venue = venues.find((item) => item.id === booking.venueId)!
              const total = venue.priceUnit === "Per plate" ? venue.price * booking.guests : venue.price
              return (
                <TableRow key={booking.id}>
                  <TableCell>
                    <TwoLine title={booking.customer} description={`${booking.occasion}, +977 ${booking.phone}`} />
                  </TableCell>
                  <TableCell>{venue.name}</TableCell>
                  <TableCell>
                    <TwoLine title={formatDate(booking.date, "d MMM yyyy")} description={booking.slot} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{booking.guests}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNpr(booking.advance)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNpr(Math.max(0, total - booking.advance))}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </SectionCard>
      {(edit === "new" || editing) && (
        <VenueFormDialog key={edit} venue={editing} onClose={() => setEdit(null)} />
      )}
      {edit === "booking" && <BookingFormDialog venues={venues} onClose={() => setEdit(null)} />}
    </Page>
  )
}
