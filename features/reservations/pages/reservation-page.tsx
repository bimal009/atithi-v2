"use client"

import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { MessageCircleIcon, PrinterIcon, UserIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ChannelLabel } from "@/components/shared/channel-label"
import { DemoButton } from "@/components/shared/demo-button"
import { DescriptionList, PriceLines } from "@/components/shared/description-list"
import { StatusBadge } from "@/components/shared/status-badge"
import { countNights, formatDate, formatNpr, plural } from "@/lib/format"
import { Can } from "@/features/member/components/can"

import { useReservation } from "../client/use-reservations"
import { FolioTable } from "../components/folio-table"
import { StatusActions } from "../components/status-actions"
import { TakePaymentDialog } from "../components/take-payment-dialog"
import { SOURCE_CHANNEL } from "../schema"

export function ReservationPage({ propertyId, reservationId }: { propertyId: string; reservationId: string }) {
  const base = `/properties/${propertyId}`
  const { data: reservation } = useReservation(reservationId)

  if (reservation === undefined) return <PageSkeleton variant="detail" />
  if (reservation === null) notFound()

  const due = reservation.total - reservation.paidAmount
  const image = reservation.roomType.images[0]?.file.url ?? "/no-photo.svg"

  return (
    <Page className="mx-auto max-w-6xl">
      <PageHeader
        back={{ href: `${base}/reservations`, label: "Reservations" }}
        title={
          <>
            {reservation.guest.name}
            <StatusBadge status={reservation.status} />
          </>
        }
        description={`${reservation.id}, ${reservation.guest.phone}, ${reservation.guest.nationality}.`}
      >
        <DemoButton>
          <PrinterIcon />
          Print card
        </DemoButton>
        <Can part="bookings">
          <StatusActions reservation={reservation} />
        </Can>
      </PageHeader>

      <Card className="grid gap-0 py-0 lg:grid-cols-[260px_minmax(0,1fr)]">
        <Image
          src={image}
          alt={reservation.roomType.name}
          width={520}
          height={400}
          className="h-44 w-full object-cover lg:h-full"
        />
        <div className="flex flex-col gap-5 p-5">
          <DescriptionList
            className="grid-cols-2 sm:grid-cols-4"
            items={[
              ["Check-in", formatDate(reservation.checkIn, "EEE d MMM")],
              ["Check-out", formatDate(reservation.checkOut, "EEE d MMM")],
              ["Nights", countNights(reservation.checkIn, reservation.checkOut)],
              [
                "Guests",
                reservation.children
                  ? `${plural(reservation.adults, "adult")}, ${reservation.children} children`
                  : plural(reservation.adults, "adult"),
              ],
              ["Room", reservation.room.number],
              ["Room type", reservation.roomType.name],
              ["Rate plan", reservation.ratePlanName ?? "Room price"],
              ["Source", <ChannelLabel key="source" channel={SOURCE_CHANNEL[reservation.source]} />],
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <Can part="inbox">
              <Link
                href={`${base}/inbox`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <MessageCircleIcon />
                Message
              </Link>
            </Can>
            <Link
              href={`${base}/guests/${reservation.guestId}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <UserIcon />
              Guest profile
            </Link>
          </div>
          {reservation.note && (
            <p className="text-sm text-muted-foreground">{reservation.note}</p>
          )}
        </div>
      </Card>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="pb-0">
          <CardHeader>
            <CardTitle>Folio</CardTitle>
          </CardHeader>
          <FolioTable reservation={reservation} />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Payment</CardTitle>
            <CardAction>
              <StatusBadge
                status={due <= 0 ? "Paid" : reservation.paidAmount ? "Partial" : "Unpaid"}
              />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <PriceLines
              items={[
                ["Total", formatNpr(reservation.total)],
                ["Paid", formatNpr(reservation.paidAmount)],
              ]}
              total={["Balance due", formatNpr(due)]}
            />
            {due > 0 && reservation.status !== "Cancelled" && (
              <TakePaymentDialog
                reservationId={reservation.id}
                guest={reservation.guest.name}
                due={due}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </Page>
  )
}
