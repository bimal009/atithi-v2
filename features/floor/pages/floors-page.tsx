"use client";

import { useState } from "react";
import { LayersIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { toast } from "@/components/ui/toast";
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page";
import { TablePagination } from "@/components/shared/table-pagination";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { roomStatusStyles } from "@/features/room/components/room-map";
import { roomStatuses } from "@/features/room/schema";
import { cn } from "@/lib/utils";
import { Can } from "@/features/member/components/can";

import type { Floor } from "../api/floor";
import { useDeleteFloor, useFloorPage } from "../client/use-floor";
import { FloorFormDialog } from "../components/floor-form-dialog";

export function FloorsPage({ propertyId }: { propertyId: string }) {
  const [page, setPage] = useState(1);
  const { data: paged } = useFloorPage(propertyId, { page: String(page) });
  const floors = paged?.items;
  const deleteFloor = useDeleteFloor();
  // Set while the dialog is open. Without a floor it adds a new one.
  const [editing, setEditing] = useState<{ floor?: Floor }>();

  if (!floors) return <PageSkeleton />;

  const rooms = floors.flatMap((floor) => floor.rooms);

  function remove(floor: Floor) {
    toast.promise(deleteFloor.mutateAsync(floor.id), {
      loading: { title: "Deleting" },
      success: { title: `${floor.name} deleted`, type: "success" },
      error: (error: Error) => ({ title: error.message, type: "error" }),
    });
  }

  return (
    <Page>
      <PageHeader title="Floors" description="The floors your rooms are on.">
        <Can part="rooms">
          <Button onClick={() => setEditing({})}>
            <PlusIcon />
            Add floor
          </Button>
        </Can>
      </PageHeader>
      {floors.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LayersIcon />
            </EmptyMedia>
            <EmptyTitle>Add your first floor</EmptyTitle>
          </EmptyHeader>
          <EmptyContent>
            <Can part="rooms">
              <Button onClick={() => setEditing({})}>
                <PlusIcon />
                Add floor
              </Button>
            </Can>
          </EmptyContent>
        </Empty>
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-6">
            {/* Top floor first, like the building. */}
            {floors.toReversed().map((floor) => {
              const onFloor = floor.rooms;
              return (
                <section key={floor.id}>
                  <div className="mb-1.5 flex items-center gap-1">
                    <h2 className="truncate text-base font-semibold">{floor.name}</h2>
                    <span className="mr-auto ml-1 shrink-0 text-sm text-muted-foreground">
                      {onFloor.length} {onFloor.length === 1 ? "room" : "rooms"}
                    </span>
                    <Can part="rooms">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${floor.name}`}
                        onClick={() => setEditing({ floor })}
                      >
                        <PencilIcon />
                      </Button>
                    </Can>
                    <Can part="rooms">
                      <ConfirmDialog
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${floor.name}`}
                        disabled={deleteFloor.isPending}
                        title={`Delete ${floor.name}?`}
                        description="A floor can only be deleted when it has no rooms."
                        confirm="Delete floor"
                        onConfirm={() => remove(floor)}
                      >
                        <Trash2Icon />
                      </ConfirmDialog>
                    </Can>
                  </div>
                  {onFloor.length === 0 ? (
                    <p className="flex h-18 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
                      No rooms on this floor yet.
                    </p>
                  ) : (
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">
                      {onFloor.map((room) => (
                        <li
                          key={room.id}
                          className={cn(
                            "flex h-18 min-w-0 flex-col justify-center rounded-xl border px-3.5 text-sm tabular-nums",
                            roomStatusStyles[room.status],
                          )}
                        >
                          <span className="text-lg leading-6 font-semibold">{room.number}</span>
                          <span className="truncate">{room.status}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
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
          </CardContent>
        </Card>
      )}
      {editing && (
        <FloorFormDialog
          propertyId={propertyId}
          floor={editing.floor}
          onClose={() => setEditing(undefined)}
        />
      )}
      {paged && paged.total > 0 && (
        <div className="panel">
          <TablePagination page={page} total={paged.total} noun="floors" onPageChange={setPage} />
        </div>
      )}
    </Page>
  );
}
