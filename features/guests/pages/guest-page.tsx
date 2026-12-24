"use client"

import Link from "next/link"
import { notFound, useParams } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ChannelLabel } from "@/components/shared/channel-label"
import { DescriptionList } from "@/components/shared/description-list"
import { SectionCard } from "@/components/shared/section-card"
import { StatsCard } from "@/components/shared/stats"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { formatDate, formatNpr, formatNumber } from "@/lib/format"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useGuest } from "../client/use-guests"
import { GuestNotes } from "../components/guest-notes"

export function GuestPage() {
  const { base } = usePropertyPath()
  const { guestId } = useParams<{ guestId: string }>()
  const { data: guest } = useGuest(guestId)

  if (guest === undefined) return <PageSkeleton />
  if (guest === null) notFound()

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/guests`, label: "Guests" }}
        title={
          <>
            {guest.name}
            <Badge variant={guest.group === "VIP" ? "accent" : "secondary"}>{guest.group}</Badge>
          </>
        }
      />
      <div className="grid items-start gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
        <SectionCard title="Contact">
          <DescriptionList
            items={[
              ["Mobile", guest.phone],
              ["From", guest.country],
              ["Latest stay", guest.stays ? formatDate(guest.lastStay, "d MMMM yyyy") : "None yet"],
            ]}
          />
        </SectionCard>
        <div className="flex min-w-0 flex-col gap-5">
          <StatsCard
            items={[
              { label: "Stays", value: guest.stays },
              { label: "Nights", value: guest.nights },
              { label: "Spent", value: formatNpr(guest.spent) },
            ]}
          />
          <SectionCard title="Bookings" flush>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {guest.reservations.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <Link href={`${base}/reservations/${item.id}`} className="font-medium hover:underline">
                        {item.id}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {formatDate(item.checkIn)} to {formatDate(item.checkOut, "d MMM yyyy")}
                    </TableCell>
                    <TableCell>{item.roomType}</TableCell>
                    <TableCell>
                      <ChannelLabel channel={item.channel} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="text-right">{formatNumber(item.total)}</TableCell>
                  </TableRow>
                ))}
                {guest.reservations.length === 0 && (
                  <TableEmpty columns={6} title="No bookings yet" />
                )}
              </TableBody>
            </Table>
          </SectionCard>
          <SectionCard title="Notes for staff">
            <GuestNotes guestId={guest.id} notes={guest.notes} />
          </SectionCard>
        </div>
      </div>
    </Page>
  )
}
