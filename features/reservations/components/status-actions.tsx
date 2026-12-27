"use client"

import { LogInIcon, LogOutIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { formatNpr } from "@/lib/format"

import { useUpdateReservationStatus } from "../client/use-reservations"
import type { ReservationDetail } from "../api/reservations"
import type { ReservationStatus } from "../schema"

export function StatusActions({ reservation }: { reservation: ReservationDetail }) {
  const updateStatus = useUpdateReservationStatus(reservation.id)
  const due = reservation.total - reservation.paidAmount

  const changeTo = (status: ReservationStatus) =>
    updateStatus.mutate(status, {
      onSuccess: () =>
        toast.add({
          title: `${reservation.guest.name}: ${status.toLowerCase()}`,
          type: "success",
        }),
    })

  const canCancel =
    reservation.status === "Pending" || reservation.status === "Confirmed"

  return (
    <>
      {canCancel && (
        <ConfirmDialog
          variant="outline"
          title="Cancel this reservation?"
          description={`${reservation.id}, ${reservation.guest.name}. The room is free to book again.`}
          cancel="Keep it"
          confirm="Cancel reservation"
          onConfirm={() => changeTo("Cancelled")}
        >
          Cancel booking
        </ConfirmDialog>
      )}
      {reservation.status === "Pending" && (
        <Button onClick={() => changeTo("Confirmed")}>Confirm</Button>
      )}
      {reservation.status === "Confirmed" && (
        <Button data-ph-capture-attribute-button="check_in" onClick={() => changeTo("Checked in")}>
          <LogInIcon />
          Check in
        </Button>
      )}
      {reservation.status === "Checked in" && (
        <ConfirmDialog
          title={`Check out ${reservation.guest.name}?`}
          description={
            due > 0
              ? `There is still ${formatNpr(due)} to collect for room ${reservation.room.number}.`
              : `Everything is paid for room ${reservation.room.number}.`
          }
          cancel="Not yet"
          confirm={due > 0 ? "Check out unpaid" : "Check out"}
          confirmVariant="default"
          onConfirm={() => changeTo("Checked out")}
        >
          <LogOutIcon />
          Check out
        </ConfirmDialog>
      )}
    </>
  )
}
