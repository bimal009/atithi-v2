"use client"

import {
  BanknoteIcon,
  Building2Icon,
  TagIcon,
  TextIcon,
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
import { InputField, SelectField, TextareaField } from "@/components/shared/form-fields"

import { useSaveVenue } from "../client/use-venues"
import { priceUnits, venueFormSchema, type Venue, type VenueFormValues } from "../schema"

export function VenueFormDialog({ venue, onClose }: { venue?: Venue; onClose: () => void }) {
  const save = useSaveVenue(venue?.id)
  const form = useForm<VenueFormValues>({
    resolver: zodResolver(venueFormSchema),
    defaultValues: venue ?? { name: "", description: "", priceUnit: "Per plate" },
  })

  const submit = (values: VenueFormValues) =>
    save.mutate(values, {
      onSuccess: () => {
        toast.add({ title: venue ? "Changes saved" : `${values.name} added`, type: "success" })
        onClose()
      },
    })

  return (
    <Dialog open disablePointerDismissal onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{venue ? `Edit ${venue.name}` : "Add venue"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(submit)} noValidate className="flex min-h-0 flex-col gap-4">
          <ScrollArea className="-mx-4 flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0">
            <div className="flex flex-col gap-4 px-4 py-1">
              <InputField control={form.control} name="name" icon={<Building2Icon />} label="Venue name" placeholder="For example, Banquet Hall" />
              <TextareaField control={form.control} name="description" icon={<TextIcon />} placeholder="Ground floor hall with a stage and its own entrance." label="Description" />
              <InputField control={form.control} name="capacity" icon={<UsersIcon />} placeholder="200" label="Capacity" type="number" suffix="guests" />
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField control={form.control} name="price" icon={<BanknoteIcon />} placeholder="25000" label="Price" type="number" prefix="NPR" />
                <SelectField control={form.control} name="priceUnit" icon={<TagIcon />} placeholder="Choose a unit" label="Charged" options={priceUnits} />
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={save.isPending}>
              {venue ? "Save changes" : "Save venue"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
