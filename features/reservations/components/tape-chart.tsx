import Link from "next/link"
import { addDays, differenceInCalendarDays, format, isSaturday, parseISO } from "date-fns"
import { WrenchIcon } from "lucide-react"

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { ChannelIcon } from "@/components/shared/channel-label"
import { formatDate, todayDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Room } from "@/features/room/api/room"
import type { RoomType } from "@/features/room-type/api/room-type"

import type { ReservationRow } from "../api/reservations"
import { SOURCE_CHANNEL } from "../schema"

const DAYS = 14

export const barStyles = {
  "Checked in": "border-transparent bg-info text-white",
  Confirmed: "border-primary/50 bg-accent text-accent-foreground",
  Pending: "border-dashed border-warning/60 bg-warning-muted text-warning",
  "Checked out": "border-border bg-muted text-muted-foreground",
  Cancelled: "",
  "Out of order": "border-dashed border-destructive/50 bg-destructive/10 text-destructive",
}

export function TapeChart({
  from,
  roomTypes,
  rooms,
  reservations,
  base,
}: {
  from: string
  roomTypes: RoomType[]
  rooms: Room[]
  reservations: ReservationRow[]
  base: string
}) {
  const start = parseISO(from)
  const days = Array.from({ length: DAYS }, (_, index) => addDays(start, index))

  // A stay runs from the middle of its first day to the middle of its last day.
  const position = (checkIn: string, checkOut: string) => {
    const left = Math.max(differenceInCalendarDays(parseISO(checkIn), start) + 0.5, 0)
    const right = Math.min(differenceInCalendarDays(parseISO(checkOut), start) + 0.5, DAYS)
    return {
      left: `calc(${(left / DAYS) * 100}% + 2px)`,
      width: `calc(${((right - left) / DAYS) * 100}% - 4px)`,
      visible: right > left,
    }
  }

  return (
    <ScrollArea>
      <div>
        <div className="min-w-[1040px]">
          <div className="grid grid-cols-[112px_minmax(0,1fr)] border-b">
            <div className="flex items-end px-4 py-2 text-xs text-muted-foreground">
              Room
            </div>
            <div className="grid grid-cols-14">
              {days.map((day) => {
                const isToday = format(day, "yyyy-MM-dd") === todayDate()
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "border-l py-1.5 text-center text-xs text-muted-foreground",
                      isSaturday(day) && "bg-muted",
                      isToday && "bg-primary text-primary-foreground"
                    )}
                  >
                    {format(day, "EEE")}
                    <span
                      className={cn(
                        "block text-sm font-semibold tabular-nums",
                        !isToday && "text-foreground"
                      )}
                    >
                      {format(day, "d")}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {roomTypes.map((type) => (
            <div key={type.id}>
              <div className="flex h-10 items-center gap-2 border-b bg-muted px-4 text-sm">
                <span className="font-semibold">{type.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {rooms.filter((room) => room.roomTypeId === type.id).length} rooms
                </span>
              </div>
              {rooms
                .filter((room) => room.roomTypeId === type.id)
                .map((room) => (
                  <div
                    key={room.id}
                    className="grid grid-cols-[112px_minmax(0,1fr)] border-b"
                  >
                    <div className="flex h-12 items-center px-4 text-base font-semibold tabular-nums">
                      {room.number}
                    </div>
                    <div className="relative grid h-12 grid-cols-14">
                      {days.map((day) => (
                        <div
                          key={day.toISOString()}
                          className={cn("border-l", isSaturday(day) && "bg-muted/50")}
                        />
                      ))}
                      {room.status === "Out of order" && room.until && (
                        <Bar
                          href={`${base}/maintenance`}
                          className={barStyles["Out of order"]}
                          title={`${room.note}, until ${formatDate(room.until)}`}
                          {...position(from, room.until)}
                        >
                          <WrenchIcon className="size-3.5 shrink-0" />
                          {room.note}
                        </Bar>
                      )}
                      {reservations
                        .filter((item) => item.roomId === room.id)
                        .map((item) => (
                          <Bar
                            key={item.id}
                            href={`${base}/reservations/${item.id}`}
                            className={barStyles[item.status]}
                            title={`${item.guest.name}, ${formatDate(item.checkIn)} to ${formatDate(item.checkOut)}`}
                            {...position(item.checkIn, item.checkOut)}
                          >
                            <span className="shrink-0 rounded-full bg-white p-0.5">
                              <ChannelIcon channel={SOURCE_CHANNEL[item.source]} size={12} />
                            </span>
                            {item.guest.name}
                          </Bar>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}

function Bar({
  href,
  title,
  className,
  left,
  width,
  visible,
  children,
}: {
  href: string
  title: string
  className: string
  left: string
  width: string
  visible: boolean
  children: React.ReactNode
}) {
  if (!visible) return null
  return (
    <Link
      href={href}
      title={title}
      style={{ left, width }}
      className={cn(
        "absolute top-2 flex h-8 items-center gap-1.5 overflow-hidden rounded-full border px-2.5 text-sm font-medium whitespace-nowrap hover:opacity-85",
        className
      )}
    >
      {children}
    </Link>
  )
}
