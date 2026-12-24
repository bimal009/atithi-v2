"use client"

import Image from "next/image"
import Link from "next/link"
import { notFound, useParams } from "next/navigation"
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
import { usePropertyPath } from "@/hooks/use-property-path"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { useReservation } from "../client/use-reservations"
import { FolioTable } from "../components/folio-table"
import { StatusActions } from "../components/status-actions"
import { TakePaymentDialog } from "../components/take-payment-dialog"

export function ReservationPage() {
  const { base } = usePropertyPath()
  const { reservationId } = useParams<{ reservationId: string }>()
  const { data: reservation } = useReservation(reservationId)
  const { data: roomTypes = [] } = useSampleRoomTypes()

  if (reservation === undefined) return <PageSkeleton />
  if (reservation === null) notFound()

  const due = reservation.total - reservation.paid
  const image =
    roomTypes.find((type) => type.name === reservation.roomType)?.image ??
    "/images/heritage.jpg"

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/reservations`, label: "Reservations" }}
        title={
          <>
            {reservation.guest}
            <StatusBadge status={reservation.status} />
          </>
        }
        description={`${reservation.id}, ${reservation.phone}, ${reservation.country}.`}
      >
        <DemoButton>
          <PrinterIcon />
          Print card
        </DemoButton>
        <StatusActions reservation={reservation} />
      </PageHeader>

      <Card className="grid gap-0 py-0 lg:grid-cols-[260px_minmax(0,1fr)]">
        <Image
          src={image}
          alt={reservation.roomType}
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
              ["Room", reservation.room ?? "Not assigned"],
              ["Room type", reservation.roomType],
              ["Rate plan", "Room only"],
              ["Source", <ChannelLabel key="source" channel={reservation.channel} />],
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <Link
              href={`${base}/inbox`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <MessageCircleIcon />
              Message
            </Link>
            <Link
              href={`${base}/guests/${reservation.guest.toLowerCase().replaceAll(" ", "-")}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <UserIcon />
              Guest profile
            </Link>
          </div>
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
                status={due <= 0 ? "Paid" : reservation.paid ? "Partial" : "Unpaid"}
              />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <PriceLines
              items={[
                ["Total", formatNpr(reservation.total)],
                ["Paid", formatNpr(reservation.paid)],
              ]}
              total={["Balance due", formatNpr(due)]}
            />
            {due > 0 && reservation.status !== "Cancelled" && (
              <TakePaymentDialog
                reservationId={reservation.id}
                guest={reservation.guest}
                due={due}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </Page>
  )
}
