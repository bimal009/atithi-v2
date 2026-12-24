"use client"

import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ChevronRightIcon,
  MessageCircleIcon,
  PlusIcon,
  BrushCleaningIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SectionCard } from "@/components/shared/section-card"
import { StatsCard } from "@/components/shared/stats"
import { TODAY } from "@/lib/constants"
import { formatDate, formatNpr } from "@/lib/format"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useProperty } from "@/features/properties/client/use-properties"
import { useAllReservations } from "@/features/reservations/client/use-reservations"
import { useSampleRooms } from "@/features/room/client/use-room"
import { RoomMap } from "@/features/room/components/room-map"

import { useNextNights } from "../client/use-dashboard"
import { NextNightsTable } from "../components/next-nights-table"
import { TodayTable } from "../components/today-table"

export function DashboardPage() {
  const { propertyId, base } = usePropertyPath()
  const { data: property } = useProperty(propertyId)
  const { data: rooms } = useSampleRooms()
  const { data: reservations } = useAllReservations(propertyId)
  const { data: nights } = useNextNights()

  if (property === null) notFound()
  if (!property || !rooms || !reservations || !nights) return <PageSkeleton />

  const sold = rooms.filter(
    (room) => room.status === "Occupied" || room.status === "Reserved"
  ).length
  const free = rooms.filter((room) => room.status === "Available").length

  const tasks = [
    {
      icon: BrushCleaningIcon,
      title: "Clean room 304",
      description: "Emma Lindqvist arrives at 19:30",
      href: `${base}/housekeeping`,
    },
    {
      icon: MessageCircleIcon,
      title: "Reply to Kabita Rai",
      description: "Asked about 24 December, waiting 41 min",
      href: `${base}/inbox?chat=kabita-rai`,
    },
  ]

  return (
    <Page>
      <PageHeader
        title={`Good evening, ${property.name}`}
        description={`${formatDate(TODAY, "EEEE d MMMM")}. Here is what is left for today.`}
      >
        <Link href={`${base}/reservations/new`} className={buttonVariants()}>
          <PlusIcon />
          New reservation
        </Link>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-5">
          <StatsCard
            items={[
              {
                label: "Sold tonight",
                value: `${sold} of ${rooms.length}`,
                note: `${Math.round((sold / rooms.length) * 100)}%, ${free} rooms still free`,
              },
              {
                label: "Average rate tonight",
                value: formatNpr(0),
                change: "4.1%",
                note: "vs last Wed",
              },
              { label: "Collected today", value: formatNpr(84320), note: "7 payments" },
            ]}
          />
          <TodayTable reservations={reservations} base={base} />
          <SectionCard title="Next 7 nights" description="Rooms sold and what is left to sell" flush>
            <NextNightsTable nights={nights} />
          </SectionCard>
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <SectionCard
            title="Rooms now"
            action={
              <Link href={`${base}/rooms`} className="text-sm font-medium text-primary hover:underline">
                Open list
              </Link>
            }
          >
            <RoomMap rooms={rooms} />
          </SectionCard>
          <SectionCard title="To do before tonight">
            <ItemGroup className="gap-1">
              {tasks.map((task) => (
                <Item key={task.title} size="sm" className="px-2" render={<Link href={task.href} />}>
                  <ItemMedia variant="icon">
                    <task.icon className="text-primary" />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{task.title}</ItemTitle>
                    <ItemDescription className="text-xs">{task.description}</ItemDescription>
                  </ItemContent>
                  <ChevronRightIcon className="size-4 text-muted-foreground" />
                </Item>
              ))}
            </ItemGroup>
          </SectionCard>
        </div>
      </div>
    </Page>
  )
}
