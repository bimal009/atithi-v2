"use client"

import { LogInIcon, LogOutIcon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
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
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="outline" />}>
            Cancel booking
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel this reservation?</AlertDialogTitle>
              <AlertDialogDescription>
                {reservation.id}, {reservation.guest}. The room goes back on sale
                on your website.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep it</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => changeTo("Cancelled")}
              >
                Cancel reservation
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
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
        <AlertDialog>
          <AlertDialogTrigger render={<Button />}>
            <LogOutIcon />
            Check out
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Check out {reservation.guest}?</AlertDialogTitle>
              <AlertDialogDescription>
                {due > 0
                  ? `There is still ${formatNpr(due)} to collect for room ${reservation.room}.`
                  : `Everything is paid for room ${reservation.room}.`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Not yet</AlertDialogCancel>
              <AlertDialogAction onClick={() => changeTo("Checked out")}>
                {due > 0 ? "Check out unpaid" : "Check out"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  )
}
