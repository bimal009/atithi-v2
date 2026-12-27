import { PencilIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { Can } from "@/features/member/components/can"

import type { Room } from "../api/room"
import { useDeleteRoom } from "../client/use-room"

export function RoomsTable({
  rooms,
  onEdit,
  onClear,
}: {
  rooms: Room[]
  onEdit: (room: Room) => void
  onClear: () => void
}) {
  const deleteRoom = useDeleteRoom()

  function remove(room: Room) {
    toast.promise(deleteRoom.mutateAsync(room.id), {
      loading: { title: "Deleting" },
      success: { title: `Room ${room.number} deleted`, type: "success" },
      error: (error: Error) => ({ title: error.message, type: "error" }),
    })
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Room</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Floor</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Housekeeping</TableHead>
          <TableHead>Note</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rooms.map((room) => (
          <TableRow key={room.id}>
            <TableCell className="font-semibold tabular-nums">{room.number}</TableCell>
            <TableCell>{room.roomType?.name}</TableCell>
            <TableCell>{room.floor?.name}</TableCell>
            <TableCell>
              <StatusBadge status={room.status} />
            </TableCell>
            <TableCell>
              <StatusBadge status={room.cleaningStatus} />
            </TableCell>
            <TableCell className="max-w-48 truncate text-muted-foreground">
              {room.note ?? "-"}
            </TableCell>
            <TableCell>
              <Can part="rooms">
                <div className="flex justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Edit room ${room.number}`}
                    onClick={() => onEdit(room)}
                  >
                    <PencilIcon />
                    Edit
                  </Button>
                  <ConfirmDialog
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    aria-label={`Delete room ${room.number}`}
                    disabled={deleteRoom.isPending}
                    title={`Delete room ${room.number}?`}
                    description="The room is removed. You cannot undo this."
                    confirm="Delete room"
                    onConfirm={() => remove(room)}
                  >
                    <Trash2Icon />
                    Delete
                  </ConfirmDialog>
                </div>
              </Can>
            </TableCell>
          </TableRow>
        ))}
        {rooms.length === 0 && (
          <TableEmpty columns={7} title="No rooms match" onClear={onClear} />
        )}
      </TableBody>
    </Table>
  )
}
