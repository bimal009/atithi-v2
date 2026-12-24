"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "@/components/ui/toast"
import { DateField, InputField, SelectField } from "@/components/shared/form-fields"
import { TODAY } from "@/lib/constants"

import { useCreateBooking } from "../client/use-venues"
import {
  bookingFormSchema,
  occasions,
  slots,
  type BookingFormValues,
  type Venue,
} from "../schema"

export function BookingFormDialog({ venues, onClose }: { venues: Venue[]; onClose: () => void }) {
  const create = useCreateBooking()
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: { venueId: "", customer: "", phone: "", date: TODAY, advance: 0 },
  })

  const submit = (values: BookingFormValues) =>
    create.mutate(values, {
      onSuccess: () => {
        toast.add({ title: `Hall booked for ${values.customer}`, type: "success" })
        onClose()
      },
      onError: (error) => toast.add({ title: error.message, type: "error" }),
    })

  return (
    <Dialog open disablePointerDismissal onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>New hall booking</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(submit)} noValidate className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField control={form.control} name="venueId" label="Venue" options={venues.map((venue) => venue.id)} labels={Object.fromEntries(venues.map((venue) => [venue.id, venue.name]))} />
            <SelectField control={form.control} name="occasion" label="Occasion" options={occasions} />
            <InputField control={form.control} name="customer" label="Customer name" />
            <InputField control={form.control} name="phone" label="Phone" prefix="+977" type="tel" />
            <DateField control={form.control} name="date" label="Date" />
            <SelectField control={form.control} name="slot" label="Time" options={slots} />
            <InputField control={form.control} name="guests" label="Guests" type="number" />
            <InputField control={form.control} name="advance" label="Advance paid" type="number" prefix="NPR" />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={create.isPending}>
              Book hall
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
