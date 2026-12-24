"use client";

import Image from "next/image";
import { useState } from "react";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { Page, PageHeader } from "@/components/layout/page";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DescriptionList } from "@/components/shared/description-list";
import { usePropertyPath } from "@/hooks/use-property-path";
import { formatNpr } from "@/lib/format";

import type { RoomType } from "../api/room-type";
import { RoomTypeFormDialog } from "../components/room-type-form-dialog";
import { useDeleteRoomType, useRoomTypes } from "../client/use-room-type";

export function RoomTypesPage() {
  const { propertyId } = usePropertyPath();
  const { data: roomTypes } = useRoomTypes(propertyId);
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
        <Button onClick={() => setEditing({})}>
          <PlusIcon />
          Add room type
        </Button>
      </PageHeader>
      {!roomTypes ? (
        <div role="status" aria-label="Loading" className="flex flex-col gap-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : roomTypes.length === 0 ? (
        <Card className="items-center p-8 text-sm text-muted-foreground">
          Add your first room type.
        </Card>
      ) : (
        <Card className="py-0">
          <ul className="divide-y">
            {roomTypes.map((type) => (
              <li
                key={type.id}
                className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 p-4 md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,1.5fr)_auto] md:gap-x-6"
              >
                <Image
                  src={type.images[0]?.file.url ?? "/no-photo.svg"}
                  alt=""
                  width={192}
                  height={128}
                  className="aspect-3/2 w-full rounded-md object-cover"
                />
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold">{type.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {type.size} sq m, {type.bed}
                  </p>
                </div>
                <DescriptionList
                  className="col-span-full row-start-2 grid-cols-3 md:col-span-1 md:row-start-auto"
                  items={[
                    ["Code", type.code],
                    ["From", formatNpr(type.rate)],
                    ["Sleeps", type.maxGuests],
                  ]}
                />
                <div className="col-start-3 row-start-1 flex gap-2 md:col-start-4">
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`Edit ${type.name}`}
                    onClick={() => setEditing({ roomType: type })}
                  >
                    <PencilIcon />
                    Edit
                  </Button>
                  <ConfirmDialog
                    variant="destructive"
                    size="sm"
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
              </li>
            ))}
          </ul>
        </Card>
      )}
      {editing && (
        <RoomTypeFormDialog
          propertyId={propertyId}
          roomType={editing.roomType}
          onClose={() => setEditing(undefined)}
        />
      )}
    </Page>
  );
}
