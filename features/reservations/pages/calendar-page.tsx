"use client"

import Link from "next/link"
import { addDays, format, isValid, parseISO } from "date-fns"
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react"
import { useQueryStates } from "nuqs"

import { Button, buttonVariants } from "@/components/ui/button"
import { PageSkeleton } from "@/components/layout/page"
import { FilterSelect } from "@/components/shared/filters"
import { useSampleRooms } from "@/features/room/client/use-room"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { useAllReservations } from "../client/use-reservations"
import { barStyles, TapeChart } from "../components/tape-chart"
import { calendarParams } from "../search-params"

const legend = ["Checked in", "Confirmed", "Pending", "Checked out", "Out of order"] as const

export function CalendarPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const [params, setParams] = useQueryStates(calendarParams)
  const { type } = params
  const from = isValid(parseISO(params.from)) ? params.from : calendarParams.from.defaultValue
  const { data: roomTypes } = useSampleRoomTypes()
  const { data: rooms } = useSampleRooms()
  const { data: reservations } = useAllReservations(propertyId)

  if (!roomTypes || !rooms || !reservations) return <PageSkeleton />

  const move = (days: number) =>
    setParams({ from: format(addDays(parseISO(from), days), "yyyy-MM-dd") })

  return (
    <div className="m-3 flex min-w-0 flex-1 flex-col overflow-hidden panel">
      <div className="flex flex-wrap items-center gap-2 border-b p-4 md:px-6">
        <h1 className="mr-2 text-2xl font-bold tracking-tight">Calendar</h1>
        <Button variant="outline" size="icon-sm" aria-label="Earlier" onClick={() => move(-7)}>
          <ChevronLeftIcon />
        </Button>
        <Button variant="outline" size="sm" onClick={() => setParams({ from: null })}>
          Today
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Later" onClick={() => move(7)}>
          <ChevronRightIcon />
        </Button>
        <span className="text-base font-semibold tabular-nums">
          {format(parseISO(from), "d MMM")} to{" "}
          {format(addDays(parseISO(from), 13), "d MMM")}
        </span>
        <div className="ml-auto flex flex-wrap gap-2">
          <FilterSelect
            label="Type"
            value={type}
            onChange={(value) => setParams({ type: value })}
            options={["All", ...roomTypes.map((item) => item.name)]}
          />
          <Link href={`${base}/reservations/new`} className={buttonVariants()}>
            <PlusIcon />
            New
          </Link>
        </div>
      </div>
      <TapeChart
        from={from}
        base={base}
        rooms={rooms}
        reservations={reservations.filter((item) => item.status !== "Cancelled")}
        roomTypes={roomTypes.filter((item) => type === "All" || item.name === type)}
      />
      <div className="flex flex-wrap gap-x-5 gap-y-2 px-4 py-3.5 text-sm text-muted-foreground md:px-6">
        {legend.map((status) => (
          <span key={status} className="inline-flex items-center gap-1.5">
            <span className={`h-4 w-6 rounded-md border ${barStyles[status]}`} />
            {status}
          </span>
        ))}
      </div>
    </div>
  )
}
