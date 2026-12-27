"use client"

import Link from "next/link"
import { notFound } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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

import { SOURCE_CHANNEL } from "@/features/reservations/schema"

import { guestSummary } from "../schema"
import { useGuest, useSetGuestVip } from "../client/use-guests"
import { GuestNotes } from "../components/guest-notes"

export function GuestPage({ propertyId, guestId }: { propertyId: string; guestId: string }) {
  const base = `/properties/${propertyId}`
  const { data: guest } = useGuest(guestId)
  const setVip = useSetGuestVip(guestId)

  if (guest === undefined) return <PageSkeleton variant="detail" />
  if (guest === null) notFound()

  const summary = guestSummary(guest)

  return (
    <Page className="mx-auto max-w-7xl">
      <PageHeader
        back={{ href: `${base}/guests`, label: "Guests" }}
        title={
          <>
            {guest.name}
            <Badge variant={summary.group === "VIP" ? "accent" : "secondary"}>{summary.group}</Badge>
          </>
        }
      >
        <Button
          variant="outline"
          disabled={setVip.isPending}
          onClick={() => setVip.mutate(!guest.vip)}
        >
          {guest.vip ? "Remove VIP" : "Mark as VIP"}
        </Button>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
        <SectionCard title="Contact">
          <DescriptionList
            items={[
              ["Mobile", guest.phone],
              ["Email", guest.email || "Not given"],
              ["From", guest.nationality],
              ["Latest stay", summary.lastStay ? formatDate(summary.lastStay, "d MMMM yyyy") : "None yet"],
            ]}
          />
        </SectionCard>
        <div className="flex min-w-0 flex-col gap-5">
          <StatsCard
            items={[
              { label: "Stays", value: summary.stays },
              { label: "Nights", value: summary.nights },
              { label: "Paid", value: formatNpr(summary.spent) },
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
                    <TableCell>
                      Room {item.room.number}, {item.roomType.name}
                    </TableCell>
                    <TableCell>
                      <ChannelLabel channel={SOURCE_CHANNEL[item.source]} />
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
