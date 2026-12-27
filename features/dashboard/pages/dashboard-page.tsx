"use client"

import Link from "next/link"
import { notFound } from "next/navigation"
import {
  BanknoteIcon,
  BedDoubleIcon,
  DoorOpenIcon,
  LogInIcon,
  LogOutIcon,
  MessageCircleIcon,
  PlusIcon,
  TagIcon,
  UsersIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SectionCard } from "@/components/shared/section-card"
import { StatsCard } from "@/components/shared/stats"
import { formatDate, formatNpr, plural, todayDate } from "@/lib/format"
import { useWaitingChats } from "@/features/inbox/client/use-inbox"
import { useProperty } from "@/features/properties/client/use-properties"
import { WaitingList } from "@/features/portfolio/components/waiting-list"
import { RoomMap } from "@/features/room/components/room-map"

import { useDashboard } from "../client/use-dashboard"
import { OccupancyCard } from "../components/occupancy-card"
import { RoomTypeCards } from "../components/room-type-cards"
import { TodayTable } from "../components/today-table"

export function DashboardPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const { data: property } = useProperty(propertyId)
  const { data } = useDashboard(propertyId)
  const { data: chats } = useWaitingChats({ property: property?.name, order: "oldest", limit: "5" })

  if (property === null) notFound()
  if (!property || !data) return <PageSkeleton variant="dashboard" />

  const today = todayDate()
  const { stats } = data
  const tonight = data.nights.find((night) => night.date === today)!
  const lastWeek = data.nights.find((night) => night.date < today && formatDate(night.date, "EEE") === formatDate(today, "EEE"))!
  const difference = tonight.sold - lastWeek.sold

  const rooms = data.roomTypes.flatMap((type) =>
    type.rooms.map((room) => ({
      number: room.number,
      floor: room.floor.level,
      floorName: room.floor.name,
      status: room.status,
      guest: room.guest,
    }))
  )

  return (
    <Page>
      <PageHeader title={property.name} description={formatDate(today, "EEEE d MMMM yyyy")}>
        <Link href={`${base}/reservations/new`} className={buttonVariants()}>
          <PlusIcon />
          New reservation
        </Link>
      </PageHeader>
      <StatsCard
        items={[
          {
            icon: BedDoubleIcon,
            label: "Sold tonight",
            value: `${tonight.sold} of ${data.total}`,
            change: difference === 0 ? undefined : `${Math.abs(difference)}`,
            down: difference < 0,
            note: difference === 0 ? "same as last week" : "vs last week",
          },
          { icon: LogInIcon, label: "Arrivals today", value: stats.arrivals, note: `${stats.toArrive} still to arrive` },
          { icon: LogOutIcon, label: "Departures today", value: stats.departures, note: `${stats.toLeave} still in room` },
          { icon: UsersIcon, label: "Guests in house", value: stats.guests, note: plural(stats.roomsInHouse, "room") },
          {
            icon: TagIcon,
            label: "Average rate tonight",
            value: formatNpr(tonight.sold ? tonight.revenue / tonight.sold : 0),
          },
          { icon: BanknoteIcon, label: "Collected today", value: formatNpr(stats.collected), note: plural(stats.payments, "payment") },
        ]}
      />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <OccupancyCard nights={data.nights} />
        <SectionCard
          icon={MessageCircleIcon}
          title="Waiting for a reply"
          action={
            <Link href={`${base}/inbox`} className="text-sm font-medium text-primary hover:underline">
              Open inbox
            </Link>
          }
        >
          <WaitingList chats={chats?.items ?? []} />
        </SectionCard>
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <TodayTable reservations={data.today} base={base} />
        <SectionCard
          icon={DoorOpenIcon}
          title="Rooms now"
          action={
            <Link href={`${base}/rooms`} className="text-sm font-medium text-primary hover:underline">
              Open list
            </Link>
          }
        >
          <RoomMap rooms={rooms} />
        </SectionCard>
      </div>
      <RoomTypeCards roomTypes={data.roomTypes} base={base} />
    </Page>
  )
}
