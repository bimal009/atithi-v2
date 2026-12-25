"use client"

import {
  BabyIcon,
  GlobeIcon,
  MailIcon,
  NotebookPenIcon,
  PhoneIcon,
  StoreIcon,
  TagIcon,
  UserIcon,
  WalletIcon,
} from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { addDays, format } from "date-fns"
import { Controller, useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "@/components/ui/toast"
import { PriceLines } from "@/components/shared/description-list"
import {
  CheckboxField,
  DateField,
  InputField,
  SelectField,
  TextareaField,
} from "@/components/shared/form-fields"
import { countNights, formatDate, formatNpr, formatNumber, plural } from "@/lib/format"
import type { AvailabilityDay } from "@/features/rates/schema"
import type { SampleRoomType } from "@/features/room-type/schema"

import { useCreateReservation } from "../client/use-reservations"
import {
  bookingSources,
  depositOptions,
  nationalities,
  ratePlanNames,
  reservationFormSchema,
  type ReservationFormValues,
} from "../schema"

export function ReservationForm({
  propertyId,
  roomTypes,
  availability,
}: {
  propertyId: string
  roomTypes: SampleRoomType[]
  availability: Record<string, AvailabilityDay[]>
}) {
  const router = useRouter()
  const base = `/properties/${propertyId}`
  const createReservation = useCreateReservation()

  const form = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationFormSchema),
    defaultValues: {
      checkIn: format(new Date(), "yyyy-MM-dd"),
      checkOut: format(addDays(new Date(), 2), "yyyy-MM-dd"),
      adults: 2,
      children: 0,
      roomTypeId: "standard-garden",
      ratePlan: "Room only",
      guest: "",
      phone: "+977 ",
      email: "",
      nationality: "Nepali",
      note: "",
      source: "Phone",
      deposit: "No deposit",
      sendConfirmation: true,
    },
  })

  const values = useWatch({ control: form.control }) as ReservationFormValues
  const roomType = roomTypes.find((type) => type.id === values.roomTypeId)
  const nights = Math.max(0, countNights(values.checkIn, values.checkOut))
  // The room must be free every night. Dates without data count as fully open.
  const freeRooms = (type: SampleRoomType) =>
    Math.min(
      type.numbers.length,
      ...(availability[type.id] ?? [])
        .filter((day) => day.date >= values.checkIn && day.date < values.checkOut)
        .map((day) => day.free)
    )

  const roomPrice = (roomType?.rate ?? 0) * nights
  const service = roomPrice * 0.1
  const vat = (roomPrice + service) * 0.13
  const total = roomPrice + service + vat

  const onSubmit = form.handleSubmit((data) =>
    createReservation.mutate(data, {
      onSuccess: (reservation) => {
        toast.add({
          title: "Reservation created",
          description: `${reservation.id} for ${reservation.guest}.`,
          type: "success",
        })
        router.push(`${base}/reservations/${reservation.id}`)
      },
    })
  )

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]"
    >
      <div className="flex min-w-0 flex-col gap-5">
        <Card>
          <CardHeader>
            <CardTitle>Stay</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-4">
            <DateField control={form.control} name="checkIn" label="Check-in" />
            <DateField
              control={form.control}
              name="checkOut"
              label="Check-out"
              description={plural(nights, "night")}
            />
            <InputField control={form.control} name="adults" icon={<UserIcon />} placeholder="2" label="Adults" type="number" min={1} />
            <InputField control={form.control} name="children" icon={<BabyIcon />} placeholder="0" label="Children" type="number" min={0} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Choose a room</CardTitle>
            <CardDescription>Price per night, before tax</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Controller
              control={form.control}
              name="roomTypeId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <RadioGroup
                    aria-label="Room type"
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    {roomTypes.map((type) => (
                      <FieldLabel key={type.id} htmlFor={type.id}>
                        <Field
                          orientation="horizontal"
                          data-disabled={!freeRooms(type)}
                        >
                          <RadioGroupItem
                            id={type.id}
                            value={type.id}
                            disabled={!freeRooms(type)}
                          />
                          <Image
                            src={type.image}
                            alt=""
                            width={112}
                            height={80}
                            className="h-10 w-14 shrink-0 rounded-md object-cover"
                          />
                          <FieldContent>
                            <FieldTitle>{type.name}</FieldTitle>
                            <FieldDescription className="text-xs">
                              {type.bed}, sleeps {type.maxGuests}.{" "}
                              {freeRooms(type)
                                ? `${freeRooms(type)} free`
                                : "Full on these dates"}
                            </FieldDescription>
                          </FieldContent>
                          <span className="shrink-0 text-sm font-medium tabular-nums">
                            {formatNumber(type.rate)}
                          </span>
                        </Field>
                      </FieldLabel>
                    ))}
                  </RadioGroup>
                  <FieldError className="text-xs" errors={[fieldState.error]} />
                </Field>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField control={form.control} name="ratePlan" icon={<TagIcon />} placeholder="Choose a rate plan" label="Rate plan" options={ratePlanNames} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Guest</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <InputField control={form.control} name="guest" icon={<UserIcon />} placeholder="Anisha Gurung" label="Full name" autoComplete="off" />
            <InputField control={form.control} name="phone" icon={<PhoneIcon />} placeholder="98XXXXXXXX" label="Mobile" type="tel" />
            <InputField control={form.control} name="email" icon={<MailIcon />} placeholder="guest@example.com" label="Email (optional)" type="email" />
            <SelectField control={form.control} name="nationality" icon={<GlobeIcon />} placeholder="Choose a country" label="Nationality" options={nationalities} />
            <div className="sm:col-span-2">
              <TextareaField control={form.control} name="note" icon={<NotebookPenIcon />} placeholder="Late arrival, needs an extra blanket." label="Note for staff (optional)" rows={2} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="xl:sticky xl:top-22">
        <CardHeader>
          <CardTitle>Summary</CardTitle>
          <CardDescription>
            {roomType?.name}, {formatDate(values.checkIn)} to{" "}
            {formatDate(values.checkOut)}, {plural(values.adults || 0, "adult")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <PriceLines
            items={[
              [`${plural(nights, "night")} at ${formatNumber(roomType?.rate ?? 0)}`, formatNumber(roomPrice)],
              ["Service charge 10%", formatNumber(service)],
              ["VAT 13%", formatNumber(vat)],
            ]}
            total={["Total", formatNpr(total)]}
          />
          <SelectField control={form.control} name="source" icon={<StoreIcon />} placeholder="Choose a source" label="Booking source" options={bookingSources} />
          <SelectField
            control={form.control}
            name="deposit"
            icon={<WalletIcon />}
            placeholder="Choose a deposit"
            label="Deposit now"
            description={`30% policy, ${formatNpr(total * 0.3)}`}
            options={depositOptions}
          />
          <CheckboxField control={form.control} name="sendConfirmation" label="Send confirmation by email" />
          <Button type="submit" size="lg" disabled={createReservation.isPending}>
            {createReservation.isPending ? "Creating" : "Create reservation"}
          </Button>
        </CardContent>
      </Card>
    </form>
  )
}
