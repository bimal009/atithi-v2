import Image from "next/image"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { StatusBadge } from "@/components/shared/status-badge"

import type { Property } from "../schema"

export function PropertyCard({
  property,
  onEdit,
}: {
  property: Property
  onEdit: () => void
}) {
  const href = `/properties/${property.id}`

  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-4 md:grid-cols-[6rem_minmax(0,1fr)_auto]">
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
      <div className="col-span-full flex justify-end gap-2 md:col-span-1">
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Edit ${property.name}`}
          onClick={onEdit}
        >
          Edit
        </Button>
        <Link href={href} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Open
        </Link>
      </div>
    </li>
  )
}
