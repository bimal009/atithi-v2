"use client"

import { ROOM_AMENITIES } from "@/lib/amenities"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { UploadIcon } from "lucide-react"
import { Controller, useForm } from "react-hook-form"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { toast } from "@/components/ui/toast"
import { DemoButton } from "@/components/shared/demo-button"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import { InputField, SelectField, TextareaField } from "@/components/shared/form-fields"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useSaveRoomType } from "../client/use-room-type"
import {
  amenities,
  bedTypes,
  roomTypeFormSchema,
  type RoomType,
  type RoomTypeFormValues,
} from "../schema"

export function RoomTypeForm({ roomType }: { roomType?: RoomType }) {
  const router = useRouter()
  const { base } = usePropertyPath()
  const saveRoomType = useSaveRoomType(roomType?.id)

  const form = useForm<RoomTypeFormValues>({
    resolver: zodResolver(roomTypeFormSchema),
    defaultValues: roomType ?? {
      name: "",
      code: "",
      description: "",
      adults: 2,
      maxGuests: 2,
      extraAdult: 0,
      child: 0,
      amenities: ["Free Wi-Fi"],
    },
  })

  const onSubmit = form.handleSubmit((values) =>
    saveRoomType.mutate(values, {
      onSuccess: () => {
        toast.add({ title: `${values.name} saved`, type: "success" })
        router.push(`${base}/room-types`)
      },
    })
  )

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]"
    >
      <FormCard
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => form.reset()}>
            Discard
          </Button>
          <Button type="submit" disabled={saveRoomType.isPending}>
            {saveRoomType.isPending ? "Saving" : "Save room type"}
          </Button>
          </>
        }
      >
        <FormSection title="Details">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField control={form.control} name="name" label="Name guests see" />
              <InputField control={form.control} name="code" label="Short code" description="Used on the calendar." />
            </div>
            <TextareaField control={form.control} name="description" label="Description" />
            <div className="grid gap-4 sm:grid-cols-4">
              <SelectField control={form.control} name="bed" label="Bed" options={bedTypes} />
              <InputField control={form.control} name="size" label="Size" type="number" suffix="sq m" />
              <InputField control={form.control} name="adults" label="Adults" type="number" />
              <InputField control={form.control} name="maxGuests" label="Maximum guests" type="number" />
            </div>
          </div>
        </FormSection>
        <FormSection title="Price">
          <div className="grid gap-4 sm:grid-cols-3">
            <InputField control={form.control} name="rate" label="Price per night" type="number" prefix="NPR" />
            <InputField control={form.control} name="extraAdult" label="Extra adult" type="number" prefix="NPR" />
            <InputField control={form.control} name="child" label="Child, 5 to 11" type="number" prefix="NPR" />
          </div>
        </FormSection>
        <FormSection title="Amenities">
          <div>
            <Controller
              control={form.control}
              name="amenities"
              render={({ field }) => (
                <div className="grid gap-3 sm:grid-cols-3">
                  {amenities.map((amenity) => {
                    const Icon = ROOM_AMENITIES[amenity]
                    return (
                    <Field key={amenity} orientation="horizontal">
                      <Checkbox
                        id={amenity}
                        checked={field.value.includes(amenity)}
                        onCheckedChange={(checked) =>
                          field.onChange(
                            checked
                              ? [...field.value, amenity]
                              : field.value.filter((item) => item !== amenity)
                          )
                        }
                      />
                      <FieldLabel htmlFor={amenity} className="font-normal">
                        <Icon className="size-4 text-muted-foreground" />
                        {amenity}
                      </FieldLabel>
                    </Field>
                    )
                  })}
                </div>
              )}
            />
          </div>
        </FormSection>
      </FormCard>
      <div className="flex flex-col gap-5">
        <Card>
          <CardHeader>
            <CardTitle>Photos</CardTitle>
            <CardAction>
              <DemoButton size="sm">
                <UploadIcon />
                Add
              </DemoButton>
            </CardAction>
          </CardHeader>
          <CardContent>
            {roomType ? (
              <Image
                src={roomType.image}
                alt={roomType.name}
                width={640}
                height={426}
                className="aspect-3/2 w-full rounded-lg object-cover"
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                Guests decide by photos first. Add at least five.
              </p>
            )}
          </CardContent>
        </Card>
        {roomType && roomType.numbers.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Rooms of this type</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {roomType.numbers.map((number) => (
                <Badge key={number} variant="secondary">
                  {number}
                </Badge>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </form>
  )
}
