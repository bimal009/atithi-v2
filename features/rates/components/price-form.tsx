"use client"

import { BanknoteIcon } from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Field, FieldTitle } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { DateField, InputField, SelectField } from "@/components/shared/form-fields"

import { useSaveRoomPrices } from "../client/use-rates"
import { priceFormSchema, type PriceFormValues } from "../schema"

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export function PriceForm({
  roomTypes,
  today,
}: {
  roomTypes: { id: string; name: string }[]
  today: string
}) {
  const save = useSaveRoomPrices()
  const form = useForm<PriceFormValues>({
    resolver: zodResolver(priceFormSchema),
    defaultValues: {
      roomTypeId: roomTypes[0].id,
      from: today,
      to: today,
      weekdays: [],
      price: null,
    },
  })

  const submit = (values: PriceFormValues) =>
    save.mutate(values, {
      onSuccess: () => toast.add({ title: "Prices saved", type: "success" }),
      onError: (error) => toast.add({ title: error.message, type: "error" }),
    })

  return (
    <form onSubmit={form.handleSubmit(submit)} noValidate className="flex flex-col gap-4">
      <SelectField
        control={form.control}
        name="roomTypeId"
        label="Room type"
        options={roomTypes.map((type) => type.id)}
        labels={Object.fromEntries(roomTypes.map((type) => [type.id, type.name]))}
      />
      <DateField control={form.control} name="from" label="From" />
      <DateField control={form.control} name="to" label="To" />
      <Controller
        control={form.control}
        name="weekdays"
        render={({ field }) => (
          <Field>
            <FieldTitle>Only on</FieldTitle>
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
      <InputField control={form.control} name="price" icon={<BanknoteIcon />} label="Price per night" type="number" prefix="NPR" description="Leave empty to go back to the room type price" />
      <Button type="submit" disabled={save.isPending}>
        {save.isPending && <Spinner />}
        Save prices
      </Button>
    </form>
  )
}
