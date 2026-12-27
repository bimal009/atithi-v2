import Image from "next/image"
import Link from "next/link"
import { BedDoubleIcon } from "lucide-react"

import { SectionCard } from "@/components/shared/section-card"
import { formatNpr } from "@/lib/format"

import type { Dashboard } from "../api/dashboard"

export function RoomTypeCards({ roomTypes, base }: { roomTypes: Dashboard["roomTypes"]; base: string }) {
  return (
    <SectionCard icon={BedDoubleIcon} title="Room types" description="What is taken right now and the price tonight">
      {roomTypes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No room types yet.{" "}
          <Link href={`${base}/room-types`} className="font-medium text-primary hover:underline">
            Add one
          </Link>
        </p>
      ) : (
        <ul className="grid auto-cols-[16rem] grid-flow-col gap-3 overflow-x-auto">
          {roomTypes.map((type) => (
            <li key={type.id} className="overflow-hidden rounded-lg border">
              <Image
                src={type.images[0]?.file.url ?? "/no-photo.svg"}
                alt=""
                width={480}
                height={270}
                className="aspect-video w-full bg-muted object-cover"
              />
              <div className="p-3">
                <p className="truncate font-semibold">{type.name}</p>
                <p className="mt-1 flex justify-between gap-2 text-sm text-muted-foreground tabular-nums">
                  <span>
                    {type.rooms.filter((room) => room.status === "Available").length} of {type.rooms.length} free
                  </span>
                  <span className="font-medium text-foreground">{formatNpr(type.price)}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  )
}
