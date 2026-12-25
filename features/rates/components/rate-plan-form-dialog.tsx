"use client"

import {
  BanknoteIcon,
  CalendarIcon,
  MoonIcon,
  TagIcon,
  TextIcon,
  UtensilsIcon,
  WalletIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldTitle } from "@/components/ui/field"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import {
  DateField,
  InputField,
  SelectField,
  SwitchField,
  TextareaField,
} from "@/components/shared/form-fields"

import type { RatePlan } from "../api/rates"
import { useSaveRatePlan } from "../client/use-rates"
import {
  cancelFees,
  mealPlans,
  ratePlanSchema,
  type RatePlanFormValues,
} from "../schema"

export const mealPlanLabels = {
  EP: "Room only",
  CP: "Breakfast",
  MAP: "Breakfast and one meal",
  AP: "All meals",
}
const feeLabels = { first_night: "First night", full_stay: "Full stay" }
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export function RatePlanFormDialog({
  propertyId,
  plan,
  onClose,
}: {
  propertyId: string
  // Without a plan the form adds a new one.
  plan?: RatePlan
  onClose: () => void
}) {
  const save = useSaveRatePlan(propertyId, plan?.id)
  const form = useForm<RatePlanFormValues>({
    resolver: zodResolver(ratePlanSchema),
    defaultValues: plan
      ? {
          ...plan,
          validFrom: plan.validFrom ?? "",
          validTo: plan.validTo ?? "",
          weekdays: plan.weekdays ?? [],
        }
      : {
          name: "",
          description: "",
          active: true,
          mealPlan: "EP",
          extraPrice: 0,
          discountPercent: 0,
          taxIncluded: false,
          minNights: 1,
          maxNights: null,
          minAdvanceDays: null,
          maxAdvanceDays: null,
          validFrom: "",
          validTo: "",
          weekdays: [],
          refundable: true,
          freeCancelHours: 48,
          lateCancelFee: "first_night",
          noShowFee: "first_night",
          depositPercent: 0,
        },
  })

  const refundable = useWatch({ control: form.control, name: "refundable" })

  const submit = (values: RatePlanFormValues) => {
    // A non-refundable plan charges the full stay.
    const data: RatePlanFormValues = values.refundable
      ? values
      : { ...values, freeCancelHours: null, lateCancelFee: "full_stay", noShowFee: "full_stay" }
    save.mutate(data, {
      onSuccess: () => {
        toast.add({ title: `${values.name} saved`, type: "success" })
        onClose()
      },
      onError: (error) => toast.add({ title: error.message, type: "error" }),
    })
  }

  return (
    <Dialog open disablePointerDismissal onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{plan ? "Edit rate plan" : "Add rate plan"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(submit)} noValidate className="flex min-h-0 flex-col gap-4">
          <ScrollArea className="-mx-4 flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0">
            <div className="flex flex-col gap-4 px-4 py-1">
              <InputField control={form.control} name="name" icon={<TagIcon />} placeholder="Bed and breakfast" label="Name guests see" />
              <TextareaField control={form.control} name="description" icon={<TextIcon />} placeholder="Airport pickup included" label="Description" rows={2} />
              <SelectField control={form.control} name="mealPlan" icon={<UtensilsIcon />} label="Meals" options={mealPlans} labels={mealPlanLabels} />

              <h3 className="border-t pt-4 font-semibold">Price</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField control={form.control} name="extraPrice" icon={<BanknoteIcon />} label="Extra per night" type="number" prefix="NPR" description="Added to the room price" />
                <InputField control={form.control} name="discountPercent" label="Discount" type="number" suffix="%" description="Taken off the total" />
              </div>
              <SwitchField control={form.control} name="taxIncluded" label="Price includes tax" description="VAT and service charge" />

              <h3 className="border-t pt-4 font-semibold">Cancellation and payment</h3>
              <SwitchField control={form.control} name="refundable" label="Refundable" description="Guests can cancel and get money back" />
              {refundable && (
                <>
                  <InputField control={form.control} name="freeCancelHours" icon={<CalendarIcon />} placeholder="48" label="Free cancellation until" type="number" suffix="hours before" />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField control={form.control} name="lateCancelFee" label="Late cancellation fee" options={cancelFees} labels={feeLabels} />
                    <SelectField control={form.control} name="noShowFee" label="No show fee" options={cancelFees} labels={feeLabels} />
                  </div>
                </>
              )}
              <InputField control={form.control} name="depositPercent" icon={<WalletIcon />} label="Deposit when booking" type="number" suffix="%" description="0 means pay at the property" />

              <h3 className="border-t pt-4 font-semibold">Stay and booking limits</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField control={form.control} name="minNights" icon={<MoonIcon />} label="Minimum nights" type="number" />
                <InputField control={form.control} name="maxNights" icon={<MoonIcon />} placeholder="No limit" label="Maximum nights" type="number" />
                <InputField control={form.control} name="minAdvanceDays" placeholder="Any time" label="Book at least" type="number" suffix="days before" />
                <InputField control={form.control} name="maxAdvanceDays" placeholder="Any time" label="Book at most" type="number" suffix="days before" />
                <DateField control={form.control} name="validFrom" label="Season starts" />
                <DateField control={form.control} name="validTo" label="Season ends" />
              </div>
              <Controller
                control={form.control}
                name="weekdays"
                render={({ field }) => (
                  <Field>
                    <FieldTitle>Arrival days</FieldTitle>
                    <div className="flex flex-wrap gap-1.5">
                      {days.map((day, index) => (
                        <Button
                          key={day}
                          type="button"
                          size="sm"
                          variant={field.value.includes(index) ? "default" : "outline"}
                          aria-pressed={field.value.includes(index)}
                          onClick={() =>
                            field.onChange(
                              field.value.includes(index)
                                ? field.value.filter((item) => item !== index)
                                : [...field.value, index]
                            )
                          }
                        >
                          {day}
                        </Button>
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">None chosen means every day</p>
                  </Field>
                )}
              />
              <SwitchField control={form.control} name="active" label="On sale" description="Turn off to pause this plan" />
            </div>
          </ScrollArea>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Spinner />}
              Save plan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
