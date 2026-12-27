"use client";

import Image from "next/image";
import { useState } from "react";
import {
  BedDoubleIcon,
  PencilIcon,
  PlusIcon,
  RulerIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { Page, PageHeader } from "@/components/layout/page";
import { TablePagination } from "@/components/shared/table-pagination";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatNpr } from "@/lib/format";
import { Can } from "@/features/member/components/can";

import type { RoomType } from "../api/room-type";
import { RoomTypeFormDialog } from "../components/room-type-form-dialog";
import { useDeleteRoomType, useRoomTypePage } from "../client/use-room-type";

export function RoomTypesPage({ propertyId }: { propertyId: string }) {
  const [page, setPage] = useState(1);
  const { data: paged } = useRoomTypePage(propertyId, { page: String(page) });
  const roomTypes = paged?.items;
  const deleteRoomType = useDeleteRoomType();
  // Set while the dialog is open. Without a room type it adds a new one.
  const [editing, setEditing] = useState<{ roomType?: RoomType }>();
  function remove(type: RoomType) {
    toast.promise(deleteRoomType.mutateAsync(type.id), {
      loading: { title: "Deleting" },
      success: { title: `${type.name} deleted`, type: "success" },
      error: (error: Error) => ({ title: error.message, type: "error" }),
    });
  }

  return (
    <Page>
      <PageHeader
        title="Room types"
        description="Prices here are the starting point for every rate plan."
      >
        <Can part="rooms">
          <Button onClick={() => setEditing({})}>
            <PlusIcon />
            Add room type
          </Button>
        </Can>
      </PageHeader>
      {!roomTypes && (
        <ul
          role="status"
          aria-label="Loading room types"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <li key={index} className="panel p-2.5">
              <Skeleton className="aspect-16/9 w-full rounded-xl" />
              <div className="flex flex-col gap-2 px-1.5 py-3">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="mt-1 h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <div className="flex justify-end border-t pt-2.5">
                <Skeleton className="h-8 w-32" />
              </div>
            </li>
          ))}
        </ul>
      )}
      {roomTypes && roomTypes.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {roomTypes.map((type) => (
            <li
              key={type.id}
              className="flex flex-col panel p-2.5"
            >
              <div className="relative">
                <Image
                  src={type.images[0]?.file.url ?? "/no-photo.svg"}
                  alt=""
                  width={640}
                  height={360}
                  className="aspect-16/9 w-full rounded-xl object-cover"
                />
                <span className="absolute top-2.5 right-2.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-foreground">
                  {type.code}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-3 px-1.5 py-3">
                <div>
                  <h2 className="truncate text-lg font-semibold tracking-tight">
                    {type.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    <span className="text-base font-bold text-foreground tabular-nums">
                      {formatNpr(type.basePrice)}
                    </span>{" "}
                    per night
                  </p>
                </div>
                <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <BedDoubleIcon className="size-4 shrink-0" />
                    <span className="truncate">{type.bed}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <RulerIcon className="size-4 shrink-0" />
                    {type.sizeSqM} sq m
                  </li>
                  <li className="flex items-center gap-2">
                    <UsersIcon className="size-4 shrink-0" />
                    Sleeps {type.maxGuests}
                  </li>
                </ul>
              </div>
              <Can part="rooms">
                <div className="flex items-center justify-end gap-1 border-t pt-2.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Edit ${type.name}`}
                    onClick={() => setEditing({ roomType: type })}
                  >
                    <PencilIcon />
                    Edit
                  </Button>
                  <Separator orientation="vertical" className="h-4 self-center!" />
                  <ConfirmDialog
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    aria-label={`Delete ${type.name}`}
                    disabled={deleteRoomType.isPending}
                    title={`Delete ${type.name}?`}
                    description="The room type, its rooms and its photos are removed. You cannot undo this."
                    confirm="Delete room type"
                    onConfirm={() => remove(type)}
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
      {roomTypes?.length === 0 && (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BedDoubleIcon />
            </EmptyMedia>
            <EmptyTitle>Add your first room type</EmptyTitle>
          </EmptyHeader>
          <EmptyContent>
            <Can part="rooms">
              <Button onClick={() => setEditing({})}>
                <PlusIcon />
                Add room type
              </Button>
            </Can>
          </EmptyContent>
        </Empty>
      )}
      {editing && (
        <RoomTypeFormDialog
          propertyId={propertyId}
          roomType={editing.roomType}
          onClose={() => setEditing(undefined)}
        />
      )}
      {paged && paged.total > 0 && (
        <div className="panel">
          <TablePagination page={page} total={paged.total} noun="room types" onPageChange={setPage} />
        </div>
      )}
    </Page>
  );
}
