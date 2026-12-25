"use client"

import {
  BanknoteIcon,
  Building2Icon,
  ClockIcon,
  PartyPopperIcon,
  PhoneIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { ScrollArea } from "@/components/ui/scroll-area"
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

import type { Venue } from "../api/venues"
import { useCreateBooking } from "../client/use-venues"
import {
  bookingFormSchema,
  occasions,
  slots,
  type BookingFormValues,
} from "../schema"

export function BookingFormDialog({ venues, onClose }: { venues: Venue[]; onClose: () => void }) {
  const create = useCreateBooking()
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: { venueId: "", customer: "", phone: "", date: TODAY, advance: 0 },
  })

  const submit = (values: BookingFormValues) =>
    create.mutate({ venue: venues.find((venue) => venue.id === values.venueId)!, values }, {
      onSuccess: () => {
        toast.add({ title: `Hall booked for ${values.customer}`, type: "success" })
        onClose()
      },
      onError: (error) => toast.add({ title: error.message, type: "error" }),
    })

  return (
    <Dialog open disablePointerDismissal onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New hall booking</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(submit)} noValidate className="flex min-h-0 flex-col gap-4">
          <ScrollArea className="-mx-4 flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0">
            <div className="flex flex-col gap-4 px-4 py-1">
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField control={form.control} name="venueId" icon={<Building2Icon />} placeholder="Choose a venue" label="Venue" options={venues.map((venue) => venue.id)} labels={Object.fromEntries(venues.map((venue) => [venue.id, venue.name]))} />
                <SelectField control={form.control} name="occasion" icon={<PartyPopperIcon />} placeholder="Choose an occasion" label="Occasion" options={occasions} />
                <InputField control={form.control} name="customer" icon={<UserIcon />} placeholder="Anisha Gurung" label="Customer name" />
                <InputField control={form.control} name="phone" icon={<PhoneIcon />} placeholder="98XXXXXXXX" label="Phone" prefix="+977" type="tel" />
                <DateField control={form.control} name="date" label="Date" />
                <SelectField control={form.control} name="slot" icon={<ClockIcon />} placeholder="Choose a time" label="Time" options={slots} />
                <InputField control={form.control} name="guests" icon={<UsersIcon />} placeholder="150" label="Guests" type="number" />
                <InputField control={form.control} name="advance" icon={<BanknoteIcon />} placeholder="10000" label="Advance paid" type="number" prefix="NPR" />
              </div>
            </div>
          </ScrollArea>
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
