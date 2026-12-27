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
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { addDays, format, parseISO } from "date-fns"
import { useState } from "react"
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
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { PriceLines } from "@/components/shared/description-list"
import {
  DateField,
  InputField,
  SelectField,
  TextareaField,
} from "@/components/shared/form-fields"
import { SearchInput } from "@/components/shared/filters"
import { formatDate, formatNpr, formatNumber, plural, todayDate } from "@/lib/format"
import type { RatePlan } from "@/features/rates/api/rates"
import { useRoomPrices } from "@/features/rates/client/use-rates"
import { guestCharge, nightlyPrices, planProblem, stayNights, stayTotals } from "@/features/rates/pricing"

import { useCreateReservation, useFreeRooms } from "../client/use-reservations"
import {
  bookingSources,
  nationalities,
  NO_PLAN,
  reservationFormSchema,
  type ReservationFormValues,
} from "../schema"

export function ReservationForm({
  propertyId,
  ratePlans,
}: {
  propertyId: string
  ratePlans: RatePlan[]
}) {
  const router = useRouter()
  const base = `/properties/${propertyId}`
  const createReservation = useCreateReservation(propertyId)

  const form = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationFormSchema),
    defaultValues: {
      checkIn: todayDate(),
      checkOut: format(addDays(parseISO(todayDate()), 2), "yyyy-MM-dd"),
      adults: 2,
      children: 0,
      roomTypeId: "",
      ratePlanId: NO_PLAN,
      guest: "",
      phone: "+977 ",
      email: "",
      nationality: "Nepali",
      note: "",
      source: "Phone",
    },
  })

  const values = useWatch({ control: form.control }) as ReservationFormValues
  const { checkIn, checkOut } = values
  const [search, setSearch] = useState("")
  const { data: free, isLoading: loadingRooms } = useFreeRooms(propertyId, checkIn, checkOut, search)
  const { data: priced } = useRoomPrices(propertyId, { from: checkIn, to: checkOut, roomTypeId: values.roomTypeId })
  const roomTypes = free?.roomTypes ?? []
  const freeRooms = free?.rooms

  // Kept so the price stays when a search hides the chosen room type.
  const [picked, setPicked] = useState<(typeof roomTypes)[number]>()
  const roomType = roomTypes.find((type) => type.id === values.roomTypeId) ?? picked
  const plans = ratePlans.filter(
    (plan) => plan.active && plan.roomTypes.some((item) => item.roomTypeId === values.roomTypeId)
  )
  const plan = plans.find((item) => item.id === values.ratePlanId)
  const problem = plan ? planProblem(plan, checkIn, checkOut, todayDate()) : null
  const nights = stayNights(checkIn, checkOut).length
  const extraGuests = roomType ? guestCharge(roomType, values.adults || 0, values.children || 0) : 0
  const prices = roomType
    ? nightlyPrices({
        checkIn,
        checkOut,
        basePrice: roomType.basePrice,
        datePrices: priced?.items.find((item) => item.id === roomType.id)?.prices ?? [],
        plan,
        roomExtra: plan?.roomTypes.find((item) => item.roomTypeId === roomType.id)?.extraPerNight,
        extraGuests,
      })
    : []
  const { rooms, serviceCharge, vat, total } = stayTotals(prices, plan?.taxIncluded ?? false)

  const onSubmit = form.handleSubmit((data) =>
    createReservation.mutate(data, {
      onSuccess: (reservation) => {
        toast.add({
          title: "Reservation created",
          description: `${reservation.id} for ${data.guest}.`,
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
            {/* Enter in the search box must not submit the booking. */}
            <div onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}>
              <SearchInput placeholder="Search room types" value={search} onChange={setSearch} />
            </div>
            <Controller
              control={form.control}
              name="roomTypeId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <RadioGroup
                    aria-label="Room type"
                    className="grid gap-3 lg:grid-cols-2"
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value)
                      setPicked(roomTypes.find((type) => type.id === value))
                      form.setValue("ratePlanId", NO_PLAN)
                    }}
                  >
                    {loadingRooms &&
                      Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-17 w-full" />)}
                    {roomTypes.map((type) => {
                      const free = freeRooms?.filter((room) => room.roomTypeId === type.id).length ?? 0
                      return (
                        <FieldLabel key={type.id} htmlFor={type.id}>
                          <Field orientation="horizontal" data-disabled={!free}>
                            <RadioGroupItem id={type.id} value={type.id} disabled={!free} />
                            <Image
                              src={type.images[0]?.file.url ?? "/no-photo.svg"}
                              alt=""
                              width={112}
                              height={80}
                              className="h-10 w-14 shrink-0 rounded-md object-cover"
                            />
                            <FieldContent>
                              <FieldTitle>{type.name}</FieldTitle>
                              <FieldDescription className="text-xs">
                                {type.bed}, sleeps {type.maxGuests}.{" "}
                                {!freeRooms ? "Checking rooms" : free ? `${free} free` : "Full on these dates"}
                              </FieldDescription>
                            </FieldContent>
                            <span className="shrink-0 text-sm font-medium tabular-nums">
                              {formatNumber(type.basePrice)}
                            </span>
                          </Field>
                        </FieldLabel>
                      )
                    })}
                  </RadioGroup>
                  {free && roomTypes.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      {search ? "No room type matches." : "No room types yet. "}
                      {!search && (
                        <Link href={`${base}/room-types`} className="font-medium text-foreground underline">
                          Add one first
                        </Link>
                      )}
                    </p>
                  )}
                  <FieldError className="text-xs" errors={[fieldState.error]} />
                </Field>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                control={form.control}
                name="ratePlanId"
                icon={<TagIcon />}
                placeholder="Choose a rate plan"
                label="Rate plan"
                description={problem ?? undefined}
                options={[NO_PLAN, ...plans.map((item) => item.id)]}
                labels={{
                  [NO_PLAN]: "No rate plan (room price)",
                  ...Object.fromEntries(plans.map((item) => [item.id, item.name])),
                }}
              />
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
            {roomType?.name ?? "No room yet"},{" "}
            {checkIn && checkOut ? `${formatDate(checkIn)} to ${formatDate(checkOut)}` : "choose dates"},{" "}
            {plural(values.adults || 0, "adult")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <PriceLines
            items={[
              [plural(nights, "night"), formatNumber(rooms - extraGuests * prices.length)],
              ...(extraGuests > 0
                ? [["Extra guests", formatNumber(extraGuests * prices.length)] as [string, string]]
                : []),
              ["Service charge 10%", formatNumber(serviceCharge)],
              ["VAT 13%", formatNumber(vat)],
            ]}
            total={["Total", formatNpr(total)]}
          />
          <SelectField control={form.control} name="source" icon={<StoreIcon />} placeholder="Choose a source" label="Booking source" options={bookingSources} />
          <Button type="submit" size="lg" disabled={createReservation.isPending || !!problem}>
            {createReservation.isPending ? "Creating" : "Create reservation"}
          </Button>
        </CardContent>
      </Card>
    </form>
  )
}
