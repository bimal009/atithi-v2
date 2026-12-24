"use client"

import { PlusIcon, PrinterIcon } from "lucide-react"
import { useQueryStates } from "nuqs"

import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { DemoButton } from "@/components/shared/demo-button"
import { FilterSelect, SearchInput } from "@/components/shared/filters"
import { TablePagination } from "@/components/shared/table-pagination"
import { PAGE_SIZE } from "@/lib/constants"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { useRooms } from "../client/use-room"
import { RoomMap } from "../components/room-map"
import { RoomsTable } from "../components/rooms-table"
import { roomStatuses } from "../schema"
import { roomParams } from "../search-params"

export function RoomsPage() {
  const { base } = usePropertyPath()
  const [params, setParams] = useQueryStates(roomParams)
  const { data: rooms } = useRooms()
  const { data: roomTypes = [] } = useSampleRoomTypes()

  if (!rooms) return <PageSkeleton />

  const matches = rooms.filter(
    (room) =>
      `${room.number} ${room.guest ?? ""}`.toLowerCase().includes(params.q.toLowerCase()) &&
      (params.type === "All" || room.type === params.type) &&
      (params.floor === "All" || `${room.floor}` === params.floor) &&
      (params.status === "All" || room.status === params.status)
  )

  return (
    <Page>
      <PageHeader
        title="Rooms"
        description="Every room number, who is in it and whether it is ready."
      >
        <DemoButton>
          <PrinterIcon />
          Print list
        </DemoButton>
        <DemoButton variant="default">
          <PlusIcon />
          Add rooms
        </DemoButton>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Room number or guest" value={params.q} onChange={(q) => setParams({ q, page: 1 })} />
        <FilterSelect label="Type" value={params.type} onChange={(type) => setParams({ type, page: 1 })} options={["All", ...roomTypes.map((type) => type.name)]} />
        <FilterSelect label="Floor" value={params.floor} onChange={(floor) => setParams({ floor, page: 1 })} options={["All", "1", "2", "3"]} />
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
              <RoomMap rooms={matches} detailed />
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No rooms match these filters.</p>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="gap-0 py-0">
          <RoomsTable
            base={base}
            rooms={matches.slice((params.page - 1) * PAGE_SIZE, params.page * PAGE_SIZE)}
          />
          <TablePagination
            page={params.page}
            total={matches.length}
            noun="rooms"
            onPageChange={(page) => setParams({ page })}
          />
        </Card>
      )}
    </Page>
  )
}
