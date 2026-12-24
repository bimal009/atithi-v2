"use client"

import { BedDoubleIcon, DoorOpenIcon, PlusIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useQueryStates } from "nuqs"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { FilterSelect, SearchInput } from "@/components/shared/filters"
import { TablePagination } from "@/components/shared/table-pagination"
import { PAGE_SIZE } from "@/lib/constants"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useFloors } from "@/features/floor/client/use-floor"
import { useRoomTypes } from "@/features/room-type/client/use-room-type"

import type { Room } from "../api/room"
import { useRooms } from "../client/use-room"
import { RoomFormDialog } from "../components/room-form-dialog"
import { RoomMap } from "../components/room-map"
import { RoomsTable } from "../components/rooms-table"
import { roomStatuses } from "../schema"
import { roomParams } from "../search-params"

export function RoomsPage() {
  const { base, propertyId } = usePropertyPath()
  const [params, setParams] = useQueryStates(roomParams)
  const { data: rooms } = useRooms(propertyId)
  const { data: roomTypes } = useRoomTypes(propertyId)
  const { data: floors } = useFloors(propertyId)
  // Set while the dialog is open. Without a room it adds a new one.
  const [editing, setEditing] = useState<{ room?: Room }>()

  if (!rooms || !roomTypes || !floors) return <PageSkeleton />

  const matches = rooms.filter(
    (room) =>
      `${room.number}`.includes(params.q.trim()) &&
      (params.type === "All" || room.roomType?.name === params.type) &&
      (params.floor === "All" || room.floor?.name === params.floor) &&
      (params.status === "All" || room.status === params.status)
  )
  // Stays on a real page after rooms are deleted.
  const page = Math.min(params.page, Math.max(1, Math.ceil(matches.length / PAGE_SIZE)))

  return (
    <Page>
      <PageHeader
        title="Rooms"
        description="Every room number and whether it is ready."
      >
        {roomTypes.length > 0 && floors.length > 0 && (
          <Button onClick={() => setEditing({})}>
            <PlusIcon />
            Add room
          </Button>
        )}
      </PageHeader>
      {rooms.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {roomTypes.length === 0 ? <BedDoubleIcon /> : <DoorOpenIcon />}
            </EmptyMedia>
            <EmptyTitle>
              {roomTypes.length === 0
                ? "Add a room type first"
                : floors.length === 0
                  ? "Add a floor first"
                  : "Add your first room"}
            </EmptyTitle>
          </EmptyHeader>
          <EmptyContent>
            {roomTypes.length === 0 ? (
              <Link href={`${base}/room-types`} className={buttonVariants()}>
                Go to room types
              </Link>
            ) : floors.length === 0 ? (
              <Link href={`${base}/floors`} className={buttonVariants()}>
                Go to floors
              </Link>
            ) : (
              <Button onClick={() => setEditing({})}>
                <PlusIcon />
                Add room
              </Button>
            )}
          </EmptyContent>
        </Empty>
      ) : (
        <>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Room number" value={params.q} onChange={(q) => setParams({ q, page: 1 })} />
        <FilterSelect label="Type" value={params.type} onChange={(type) => setParams({ type, page: 1 })} options={["All", ...roomTypes.map((type) => type.name)]} />
        <FilterSelect label="Floor" value={params.floor} onChange={(floor) => setParams({ floor, page: 1 })} options={["All", ...floors.map((floor) => floor.name)]} />
        <FilterSelect label="Status" value={params.status} onChange={(status) => setParams({ status, page: 1 })} options={["All", ...roomStatuses]} />
        <Tabs className="ml-auto" value={params.view} onValueChange={(view) => setParams({ view })}>
          <TabsList>
            <TabsTrigger value="list" className="px-3">List</TabsTrigger>
            <TabsTrigger value="floor" className="px-3">Floor plan</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {params.view === "floor" ? (
        <Card>
          <CardContent>
            {matches.length ? (
              <RoomMap
                rooms={matches.map((room) => ({
                  number: room.number,
                  status: room.status,
                  floor: room.floor!.level,
                  floorName: room.floor!.name,
                }))}
                detailed
              />
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No rooms match these filters.</p>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="gap-0 py-0">
          <RoomsTable
            rooms={matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
            onEdit={(room) => setEditing({ room })}
            onClear={() => setParams(null)}
          />
          <TablePagination
            page={page}
            total={matches.length}
            noun="rooms"
            onPageChange={(page) => setParams({ page })}
          />
        </Card>
      )}
        </>
      )}
      {editing && (
        <RoomFormDialog
          propertyId={propertyId}
          roomTypes={roomTypes}
          floors={floors}
          room={editing.room}
          onClose={() => setEditing(undefined)}
        />
      )}
    </Page>
  )
}
