"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  BedDoubleIcon,
  CircleCheckIcon,
  HashIcon,
  LayersIcon,
  BrushCleaningIcon,
  StickyNoteIcon,
} from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  InputField,
  SelectField,
  TextareaField,
} from "@/components/shared/form-fields";
import type { Floor } from "@/features/floor/api/floor";
import type { RoomType } from "@/features/room-type/api/room-type";

import type { Room } from "../api/room";
import { useCreateRoom, useUpdateRoom } from "../client/use-room";
import {
  cleaningStatuses,
  createRoomSchema,
  roomStatuses,
  type CreateRoom,
} from "../schema";

export function RoomFormDialog({
  propertyId,
  roomTypes,
  floors,
  room,
  onClose,
}: {
  propertyId: string;
  roomTypes: RoomType[];
  floors: Floor[];
  // Without a room the form adds a new one.
  room?: Room;
  onClose: () => void;
}) {
  const createRoom = useCreateRoom(propertyId);
  const updateRoom = useUpdateRoom(room?.id ?? "");
  const isPending = createRoom.isPending || updateRoom.isPending;
  const form = useForm<CreateRoom>({
    resolver: zodResolver(createRoomSchema),
    defaultValues: room
      ? { ...room, note: room.note ?? "" }
      : {
          roomTypeId: roomTypes.length === 1 ? roomTypes[0].id : "",
          floorId: floors.length === 1 ? floors[0].id : "",
          status: "Available",
          cleaning: "Clean",
          note: "",
        },
  });

  function save(values: CreateRoom) {
    const data = { ...values, note: values.note || null };
    const options = {
      onSuccess: () => {
        toast.add({ title: `Room ${values.number} saved`, type: "success" });
        onClose();
      },
      onError: (error: Error) => {
        toast.add({ title: error.message, type: "error" });
      },
    };
    if (room) updateRoom.mutate(data, options);
    else createRoom.mutate(data, options);
  }

  return (
    <Dialog open disablePointerDismissal onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {room ? `Edit room ${room.number}` : "Add room"}
          </DialogTitle>
          <DialogDescription>
            A room number guests can be put in.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(save)}
          noValidate
          className="flex flex-col gap-3"
        >
          <SelectField
            control={form.control}
            name="roomTypeId"
            label="Room type"
            icon={<BedDoubleIcon />}
            options={roomTypes.map((type) => type.id)}
            labels={Object.fromEntries(
              roomTypes.map((type) => [type.id, type.name]),
            )}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <InputField
              control={form.control}
              name="number"
              label="Room number"
              type="number"
              icon={<HashIcon />}
              placeholder="101"
            />
            <SelectField
              control={form.control}
              name="floorId"
              label="Floor"
              icon={<LayersIcon />}
              options={floors.map((floor) => floor.id)}
              labels={Object.fromEntries(
                floors.map((floor) => [floor.id, floor.name]),
              )}
            />
            <SelectField
              control={form.control}
              name="status"
              label="Status"
              icon={<CircleCheckIcon />}
              options={roomStatuses}
            />
            <SelectField
              control={form.control}
              name="cleaning"
              label="Housekeeping"
              icon={<BrushCleaningIcon />}
              options={cleaningStatuses}
            />
          </div>
          <TextareaField
            control={form.control}
            name="note"
            label="Note"
            rows={2}
            icon={<StickyNoteIcon />}
            placeholder="Anything the front desk should know"
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
