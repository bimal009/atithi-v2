"use client"

import { PrinterIcon } from "lucide-react"
import { parseAsString, useQueryState } from "nuqs"

import { Button } from "@/components/ui/button"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { FilterSelect } from "@/components/shared/filters"
import { StatusBadge } from "@/components/shared/status-badge"
import { cleaningStatuses } from "@/features/room/schema"

import { useDashboard } from "@/features/dashboard/client/use-dashboard"
import { plural } from "@/lib/format"

import { CleaningCard } from "../components/cleaning-card"
import type { CleaningTask } from "../schema"

export function HousekeepingPage({ propertyId }: { propertyId: string }) {
  const [floor, setFloor] = useQueryState("floor", parseAsString.withDefault("All"))
  const { data } = useDashboard(propertyId)

  if (!data) return <PageSkeleton variant="cards" />

  const rooms: CleaningTask[] = data.roomTypes
    .flatMap((type) =>
      type.rooms
        .filter((room) => room.status !== "Out of order")
        .map((room) => ({
          ...room,
          roomType: type.name,
          floor: room.floor.name,
          urgent: room.arriving && (room.cleaningStatus === "Dirty" || room.cleaningStatus === "Cleaning"),
        }))
    )
    .sort((a, b) => Number(b.urgent) - Number(a.urgent) || a.number - b.number)
  const tasks = rooms.filter((task) => floor === "All" || task.floor === floor)
  const dirty = rooms.filter((task) => task.cleaningStatus === "Dirty").length

  return (
    <Page>
      <PageHeader title="Housekeeping" description={`${plural(dirty, "room")} still to clean.`}>
        <Button variant="outline" onClick={() => window.print()}>
          <PrinterIcon />
          Print sheet
        </Button>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect label="Floor" value={floor} onChange={setFloor} options={["All", ...new Set(rooms.map((room) => room.floor))]} />
      </div>
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cleaningStatuses.map((status) => {
          const column = tasks.filter((task) => task.cleaningStatus === status)
          return (
            <section key={status} aria-label={status} className="flex flex-col gap-2.5">
              <div className="flex h-8 items-center justify-between">
                <StatusBadge status={status} />
                <span className="text-sm font-semibold tabular-nums">{column.length}</span>
              </div>
              {column.map((task) => (
                <CleaningCard key={task.id} task={task} />
              ))}
              {column.length === 0 && (
                <p className="rounded-xl border border-dashed border-input p-5 text-center text-sm text-muted-foreground">
                  No rooms here
                </p>
              )}
            </section>
          )
        })}
      </div>
    </Page>
  )
}
