import Link from "next/link"
import { addDays, differenceInCalendarDays, format, isSaturday, parseISO } from "date-fns"
import { WrenchIcon } from "lucide-react"

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { ChannelIcon } from "@/components/shared/channel-label"
import { TODAY } from "@/lib/constants"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { SampleRoomRow } from "@/features/room/api/sample"
import type { SampleRoomType } from "@/features/room-type/schema"

import type { Reservation } from "../schema"

const DAYS = 14

export const barStyles = {
  "Checked in": "border-foreground bg-foreground text-background",
  Confirmed: "border-primary/50 bg-accent text-accent-foreground",
  Pending: "border-dashed border-warning/60 bg-card text-warning",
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
  roomTypes: SampleRoomType[]
  rooms: SampleRoomRow[]
  reservations: Reservation[]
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
    <ScrollArea className="bg-card">
      <div>
        <div className="min-w-[1040px]">
          <div className="grid grid-cols-[112px_minmax(0,1fr)] border-b">
            <div className="flex items-end px-4 py-2 text-xs text-muted-foreground">
              Room
            </div>
            <div className="grid grid-cols-14">
              {days.map((day) => {
                const isToday = format(day, "yyyy-MM-dd") === TODAY
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "border-l py-1.5 text-center text-xs text-muted-foreground",
                      isSaturday(day) && "bg-muted",
                      isToday && "bg-foreground text-background"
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
              <div className="flex h-8 items-center gap-2 border-b bg-background px-4 text-xs">
                <span className="font-semibold">{type.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {type.numbers.length} rooms
                </span>
              </div>
              {rooms
                .filter((room) => room.roomTypeId === type.id)
                .map((room) => (
                  <div
                    key={room.number}
                    className="grid grid-cols-[112px_minmax(0,1fr)] border-b"
                  >
                    <div className="flex h-11 items-center px-4 text-sm font-medium tabular-nums">
                      {room.number}
                    </div>
                    <div className="relative grid h-11 grid-cols-14">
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
                          {...position("2026-12-22", room.until)}
                        >
                          <WrenchIcon className="size-3.5 shrink-0" />
                          {room.note}
                        </Bar>
                      )}
                      {reservations
                        .filter((item) => item.room === room.number)
                        .map((item) => (
                          <Bar
                            key={item.id}
                            href={`${base}/reservations/${item.id}`}
                            className={barStyles[item.status]}
                            title={`${item.guest}, ${formatDate(item.checkIn)} to ${formatDate(item.checkOut)}`}
                            {...position(item.checkIn, item.checkOut)}
                          >
                            <span className="shrink-0 rounded-sm bg-card p-0.5">
                              <ChannelIcon channel={item.channel} size={12} />
                            </span>
                            {item.guest}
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
        "absolute top-1.5 flex h-8 items-center gap-1.5 overflow-hidden rounded-lg border px-2 text-xs font-medium whitespace-nowrap hover:opacity-85",
        className
      )}
    >
      {children}
    </Link>
  )
}
