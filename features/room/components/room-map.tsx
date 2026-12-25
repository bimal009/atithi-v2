import { cn } from "@/lib/utils"

import { roomStatuses, type RoomStatus } from "../schema"

export const roomStatusStyles: Record<RoomStatus, string> = {
  Occupied: "border-transparent bg-info text-white",
  Reserved: "border-primary/45 bg-accent text-accent-foreground",
  Available: "border-success/30 bg-success-muted text-success",
  "Out of order": "border-dashed border-destructive/50 bg-destructive/10 text-destructive",
}

// "detailed" shows who is in each room. The dashboard uses the small squares.
export function RoomMap({
  rooms,
  detailed,
}: {
  rooms: {
    number: number
    floor: number
    floorName?: string
    status: RoomStatus
    guest?: string
  }[]
  detailed?: boolean
}) {
  return (
    <div className="flex flex-col gap-4">
      {[...new Set(rooms.map((room) => room.floor))]
        .sort((a, b) => b - a)
        .map((floor) => (
        <div key={floor}>
          <p className="mb-2 text-sm font-medium text-muted-foreground">
            {rooms.find((room) => room.floor === floor)?.floorName ?? `Floor ${floor}`}
          </p>
          <div
            className={cn(
              "grid gap-2",
              detailed ? "grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))]"
            )}
          >
            {rooms
              .filter((room) => room.floor === floor)
              .map((room) => (
                <span
                  key={room.number}
                  title={`Room ${room.number}, ${room.status}${room.guest ? `, ${room.guest}` : ""}`}
                  className={cn(
                    "flex rounded-lg border text-sm font-semibold tabular-nums",
                    detailed ? "h-18 min-w-0 flex-col justify-center px-3.5" : "h-10 items-center justify-center",
                    roomStatusStyles[room.status]
                  )}
                >
                  <span className={cn(detailed && "text-lg leading-6")}>{room.number}</span>
                  {detailed ? (
                    <span className="truncate font-normal">{room.guest ?? room.status}</span>
                  ) : (
                    <span className="sr-only">, {room.status}</span>
                  )}
                </span>
              ))}
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
        {roomStatuses.map((status) => (
          <span key={status} className="inline-flex items-center gap-1.5">
            <span className={cn("size-4 rounded-md border", roomStatusStyles[status])} />
            {status}
            <span className="font-medium text-foreground tabular-nums">
              {rooms.filter((room) => room.status === status).length}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
