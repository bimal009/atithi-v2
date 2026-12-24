"use client"

import {
  BanknoteIcon,
  MoonIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { DateField, InputField } from "@/components/shared/form-fields"
import type { SampleRoomType } from "@/features/room-type/schema"

import { useUpdateAvailability } from "../client/use-rates"
import { availabilityFormSchema, type AvailabilityFormValues } from "../schema"

export function AvailabilityForm({ roomTypes }: { roomTypes: SampleRoomType[] }) {
  const updateAvailability = useUpdateAvailability()
  const form = useForm<AvailabilityFormValues>({
    resolver: zodResolver(availabilityFormSchema),
    defaultValues: {
      roomTypeId: "deluxe-lake-view",
      from: "2026-12-29",
      to: "2026-12-31",
      price: 12500,
      minNights: 2,
    },
  })

  const onSubmit = form.handleSubmit((values) =>
    updateAvailability.mutate(values, {
      onSuccess: () =>
        toast.add({
          title: "Prices saved",
          description: "Your website shows the new prices.",
          type: "success",
        }),
    })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Controller
        control={form.control}
        name="roomTypeId"
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="roomTypeId">Room type</FieldLabel>
            <Select
              value={field.value}
              onValueChange={field.onChange}
              items={roomTypes.map((type) => ({ value: type.id, label: type.name }))}
            >
              <SelectTrigger id="roomTypeId">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {roomTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
      />
      <DateField control={form.control} name="from" label="From" />
      <DateField control={form.control} name="to" label="To" />
      <InputField control={form.control} name="price" icon={<BanknoteIcon />} placeholder="6500" label="Price per night" type="number" prefix="NPR" />
      <InputField control={form.control} name="minNights" icon={<MoonIcon />} placeholder="1" label="Minimum nights" type="number" suffix="nights" />
      <Button type="submit" disabled={updateAvailability.isPending}>
        {updateAvailability.isPending ? "Saving" : "Save changes"}
      </Button>
    </form>
  )
}
