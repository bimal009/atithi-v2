import Image from "next/image"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { DescriptionList } from "@/components/shared/description-list"
import { StatusBadge } from "@/components/shared/status-badge"
import { formatNpr } from "@/lib/format"

import type { Property } from "../schema"

export function PropertyCard({ property }: { property: Property }) {
  const href = `/properties/${property.id}`
  const occupancy = property.rooms
    ? Math.round((property.occupied / property.rooms) * 100)
    : 0

  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-4 md:grid-cols-[6rem_minmax(0,1fr)_auto] xl:grid-cols-[6rem_minmax(0,1.4fr)_minmax(0,2fr)_auto] xl:gap-x-6">
      <Image
        src={property.image}
        alt=""
        width={192}
        height={128}
        className="aspect-3/2 w-full rounded-md object-cover"
      />
      <div className="min-w-0">
        <h2 className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          <Link href={href} className="hover:underline">
            {property.name}
          </Link>
          {property.status !== "Live" && <StatusBadge status={property.status} />}
        </h2>
        <p className="text-sm text-muted-foreground">
          {property.type}, {property.address}
        </p>
      </div>
      <DescriptionList
        className="col-span-full grid-cols-2 sm:grid-cols-4 md:order-last xl:order-none xl:col-span-1"
        items={[
          ["Rooms", property.rooms],
          ["Occupied tonight", `${property.occupied}, ${occupancy}%`],
          ["Average rate", formatNpr(property.averageRate)],
          ["Manager", property.manager ?? "Not assigned"],
        ]}
      />
      <div className="col-span-full flex justify-end gap-2 md:col-span-1">
        <Link
          href={`${href}/edit`}
          aria-label={`Edit ${property.name}`}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Edit
        </Link>
        <Link href={href} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Open
        </Link>
      </div>
    </li>
  )
}
