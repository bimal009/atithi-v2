"use client"

import { LogInIcon, LogOutIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { formatNpr } from "@/lib/format"

import { useUpdateReservationStatus } from "../client/use-reservations"
import type { Reservation, ReservationStatus } from "../schema"

export function StatusActions({ reservation }: { reservation: Reservation }) {
  const updateStatus = useUpdateReservationStatus(reservation.id)
  const due = reservation.total - reservation.paid

  const changeTo = (status: ReservationStatus) =>
    updateStatus.mutate(status, {
      onSuccess: () =>
        toast.add({
          title: `${reservation.guest}: ${status.toLowerCase()}`,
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
          description={`${reservation.id}, ${reservation.guest}. The room goes back on sale on your website.`}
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
        <Button onClick={() => changeTo("Checked in")}>
          <LogInIcon />
          Check in
        </Button>
      )}
      {reservation.status === "Checked in" && (
        <ConfirmDialog
          title={`Check out ${reservation.guest}?`}
          description={
            due > 0
              ? `There is still ${formatNpr(due)} to collect for room ${reservation.room}.`
              : `Everything is paid for room ${reservation.room}.`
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
