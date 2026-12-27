import Image from "next/image"
import Link from "next/link"
import {
  ArrowRightIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  Trash2Icon,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { cn } from "@/lib/utils"
import { Can } from "@/features/member/components/can"

import type { Property } from "../api/properties"
import { useDeleteProperty } from "../client/use-properties"

export function PropertyCardSkeleton() {
  return (
    <li className="panel p-2.5">
      <Skeleton className="aspect-16/9 w-full rounded-xl" />
      <div className="flex flex-col gap-2 px-1.5 py-3">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="mt-1 h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <div className="flex justify-between border-t pt-2.5">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-8 w-20" />
      </div>
    </li>
  )
}

export function PropertyCard({
  property,
  onEdit,
}: {
  property: Property
  onEdit: () => void
}) {
  const href = `/properties/${property.id}`
  const deleteProperty = useDeleteProperty()

  function remove() {
    toast.promise(deleteProperty.mutateAsync(property.id), {
      loading: { title: "Deleting" },
      success: { title: `${property.name} deleted`, type: "success" },
      error: (error: Error) => ({ title: error.message, type: "error" }),
    })
  }

  return (
    <li className="flex flex-col panel p-2.5">
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden>
          <Image
            src={property.cover?.url ?? "/no-photo.svg"}
            alt=""
            width={640}
            height={360}
            className="aspect-16/9 w-full rounded-xl object-cover"
          />
        </Link>
        <span className="absolute top-2.5 right-2.5 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-foreground">
          <span
            className={cn(
              "size-1.5 rounded-full",
              property.status === "Live" ? "bg-success" : "bg-warning"
            )}
          />
          {property.status}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 px-1.5 py-3">
        <div>
          <h2 className="truncate text-lg font-semibold tracking-tight">
            <Link href={href} className="hover:underline">
              {property.name}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground">
            {property.type} in {property.province}
          </p>
        </div>
        <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <MapPinIcon className="size-4 shrink-0" />
            <span className="truncate">{property.address}</span>
          </li>
          <li className="flex items-center gap-2">
            <PhoneIcon className="size-4 shrink-0" />
            <span className="tabular-nums">+977 {property.phone}</span>
          </li>
        </ul>
      </div>
      <div className="flex items-center gap-1 border-t pt-2.5">
        <Can part="settings">
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Edit ${property.name}`}
            onClick={onEdit}
          >
            <PencilIcon />
            Edit
          </Button>
          <Separator orientation="vertical" className="h-4 self-center!" />
          <ConfirmDialog
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            aria-label={`Delete ${property.name}`}
            disabled={deleteProperty.isPending}
            title={`Delete ${property.name}?`}
            description="The property and its cover photo are removed. You cannot undo this."
            confirm="Delete property"
            onConfirm={remove}
          >
            <Trash2Icon />
            Delete
          </ConfirmDialog>
        </Can>
        <Link href={href} className={cn(buttonVariants(), "ml-auto")}>
          Open
          <ArrowRightIcon />
        </Link>
      </div>
    </li>
  )
}
