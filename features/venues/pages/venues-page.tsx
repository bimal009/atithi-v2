"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { CalendarHeartIcon, PartyPopperIcon, PencilIcon, PlusIcon, Trash2Icon, UsersIcon } from "lucide-react"
import { parseAsString, useQueryState } from "nuqs"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { toast } from "@/components/ui/toast"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { TablePagination } from "@/components/shared/table-pagination"
import { formatNpr } from "@/lib/format"
import { Can } from "@/features/member/components/can"

import { useDeleteVenue, useVenuePage } from "../client/use-venues"
import { VenueFormDialog } from "../components/venue-form-dialog"

export function VenuesPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const [page, setPage] = useState(1)
  const { data: paged } = useVenuePage(propertyId, { page: String(page) })
  const venues = paged?.items
  const deleteVenue = useDeleteVenue()
  const [edit, setEdit] = useQueryState("edit", parseAsString)

  if (!venues) return <PageSkeleton variant="cards" />

  const editing = venues.find((venue) => venue.id === edit)

  return (
    <Page>
      <PageHeader title="Venues" description="Halls and lawns for weddings, parties and meetings.">
        <Can part="rooms">
          <Button variant="outline" onClick={() => setEdit("new")}>
            <PlusIcon />
            Add venue
          </Button>
        </Can>
        {venues.length > 0 && (
          <Link href={`${base}/venues/bookings`} className={buttonVariants()}>
            <CalendarHeartIcon />
            See bookings
          </Link>
        )}
      </PageHeader>
      {venues.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PartyPopperIcon />
            </EmptyMedia>
            <EmptyTitle>Add your first venue</EmptyTitle>
          </EmptyHeader>
          <EmptyContent>
            <Can part="rooms">
              <Button onClick={() => setEdit("new")}>
                <PlusIcon />
                Add venue
              </Button>
            </Can>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {venues.map((venue) => (
            <li key={venue.id} className="flex flex-col panel p-2.5">
              <Image src={venue.images[0]?.file.url ?? "/no-photo.svg"} alt="" width={640} height={360} className="aspect-16/9 w-full rounded-xl object-cover" />
              <div className="flex flex-1 flex-col gap-1 px-1.5 py-3">
                <h2 className="truncate text-lg font-semibold tracking-tight">{venue.name}</h2>
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground tabular-nums">{formatNpr(venue.price)}</span>{" "}
                  {venue.priceUnit.toLowerCase()}
                </p>
                <p className="line-clamp-2 text-sm text-muted-foreground">{venue.description}</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                  <UsersIcon className="size-4" />
                  Up to {venue.capacity} guests
                </p>
              </div>
              <Can part="rooms">
                <div className="flex items-center justify-end gap-1 border-t pt-2.5">
                  <Button variant="ghost" size="sm" aria-label={`Edit ${venue.name}`} onClick={() => setEdit(venue.id)}>
                    <PencilIcon />
                    Edit
                  </Button>
                  <Separator orientation="vertical" className="h-4 self-center!" />
                  <ConfirmDialog
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    aria-label={`Delete ${venue.name}`}
                    disabled={deleteVenue.isPending}
                    title={`Delete ${venue.name}?`}
                    description="The venue and its photos are removed. You cannot undo this."
                    confirm="Delete venue"
                    onConfirm={() =>
                      toast.promise(deleteVenue.mutateAsync(venue.id), {
                        loading: { title: "Deleting" },
                        success: { title: `${venue.name} deleted`, type: "success" },
                        error: (error: Error) => ({ title: error.message, type: "error" }),
                      })
                    }
                  >
                    <Trash2Icon />
                    Delete
                  </ConfirmDialog>
                </div>
              </Can>
            </li>
          ))}
        </ul>
      )}
      {(edit === "new" || editing) && (
        <VenueFormDialog key={edit} propertyId={propertyId} venue={editing} onClose={() => setEdit(null)} />
      )}
      {paged && paged.total > 0 && (
        <div className="panel">
          <TablePagination page={page} total={paged.total} noun="venues" onPageChange={setPage} />
        </div>
      )}
    </Page>
  )
}
