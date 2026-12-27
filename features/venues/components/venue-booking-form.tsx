"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  BanknoteIcon,
  ClockIcon,
  HourglassIcon,
  PartyPopperIcon,
  PhoneIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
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
import { SearchInput } from "@/components/shared/filters"
import { DateField, InputField, SelectField } from "@/components/shared/form-fields"
import { formatDate, formatNpr, plural } from "@/lib/format"

import type { Venue } from "../api/venues"
import { useCreateBooking, useVenuePage } from "../client/use-venues"
import {
  bookingFormSchema,
  occasions,
  slots,
  venueTotal,
  type BookingFormValues,
} from "../schema"

export function VenueBookingForm({ propertyId, venues }: { propertyId: string; venues: Venue[] }) {
  const router = useRouter()
  const base = `/properties/${propertyId}`
  const create = useCreateBooking(propertyId)
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      venueId: venues.length === 1 ? venues[0].id : "",
      customer: "",
      phone: "",
      date: format(new Date(), "yyyy-MM-dd"),
      advance: 0,
    },
  })

  const values = useWatch({ control: form.control })
  const [search, setSearch] = useState("")
  // With no search this is the request the page already made.
  const { data: found } = useVenuePage(propertyId, search ? { q: search } : {})
  const options = found?.items ?? venues
  // Kept so the price stays when a search hides the chosen hall.
  const [picked, setPicked] = useState(venues.length === 1 ? venues[0] : undefined)
  const venue = options.find((item) => item.id === values.venueId) ?? picked
  const guests = values.guests || 0
  const advance = values.advance || 0
  const total = venue ? venueTotal(venue, { guests, hours: values.hours || undefined }) : 0
  const timed = venue?.priceUnit === "Per hour" || venue?.priceUnit === "Per 6 hours"

  const onSubmit = form.handleSubmit((data) =>
    create.mutate(data, {
      onSuccess: () => {
        toast.add({ title: `Hall booked for ${data.customer}`, type: "success" })
        router.push(`${base}/venues/bookings`)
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
            <CardTitle>Choose a venue</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {/* Enter in the search box must not submit the booking. */}
            <div onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}>
              <SearchInput placeholder="Search venues" value={search} onChange={setSearch} />
            </div>
            <Controller
              control={form.control}
              name="venueId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <RadioGroup
                    aria-label="Venue"
                    className="grid gap-3 lg:grid-cols-2"
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value)
                      setPicked(options.find((item) => item.id === value))
                    }}
                  >
                    {options.map((item) => (
                      <FieldLabel key={item.id} htmlFor={item.id}>
                        <Field orientation="horizontal">
                          <RadioGroupItem id={item.id} value={item.id} />
                          <Image
                            src={item.images[0]?.file.url ?? "/no-photo.svg"}
                            alt=""
                            width={160}
                            height={112}
                            className="h-14 w-20 shrink-0 rounded-lg object-cover"
                          />
                          <FieldContent>
                            <FieldTitle>{item.name}</FieldTitle>
                            <FieldDescription>Up to {plural(item.capacity, "guest")}</FieldDescription>
                          </FieldContent>
                          <span className="shrink-0 text-right text-sm tabular-nums">
                            <span className="block font-semibold">{formatNpr(item.price)}</span>
                            <span className="text-muted-foreground">{item.priceUnit.toLowerCase()}</span>
                          </span>
                        </Field>
                      </FieldLabel>
                    ))}
                  </RadioGroup>
                  {options.length === 0 && <p className="text-sm text-muted-foreground">No venue matches.</p>}
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Event</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <SelectField control={form.control} name="occasion" icon={<PartyPopperIcon />} placeholder="Choose an occasion" label="Occasion" options={occasions} />
            <InputField
              control={form.control}
              name="guests"
              icon={<UsersIcon />}
              placeholder="150"
              label="Guests"
              type="number"
              min={1}
              description={venue && `${venue.name} holds up to ${plural(venue.capacity, "guest")}.`}
            />
            <DateField control={form.control} name="date" label="Date" />
            <SelectField control={form.control} name="slot" icon={<ClockIcon />} placeholder="Choose a time" label="Time" options={slots} />
            {timed && (
              <InputField control={form.control} name="hours" icon={<HourglassIcon />} placeholder="6" label="Hours" type="number" min={1} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customer</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <InputField control={form.control} name="customer" icon={<UserIcon />} placeholder="Anisha Gurung" label="Customer name" autoComplete="off" />
            <InputField control={form.control} name="phone" icon={<PhoneIcon />} placeholder="98XXXXXXXX" label="Phone" prefix="+977" type="tel" />
          </CardContent>
        </Card>
      </div>

      <Card className="xl:sticky xl:top-22">
        <CardHeader>
          <CardTitle>Summary</CardTitle>
          <CardDescription>
            {venue
              ? `${venue.name}, ${formatDate(values.date || format(new Date(), "yyyy-MM-dd"), "d MMM yyyy")}${values.slot ? `, ${values.slot.toLowerCase()}` : ""}`
              : "Choose a venue to see the price."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <InputField control={form.control} name="advance" icon={<BanknoteIcon />} placeholder="10000" label="Advance paid" type="number" prefix="NPR" min={0} />
          {venue && (
            <PriceLines
              items={[
                [`${formatNpr(venue.price)} ${venue.priceUnit.toLowerCase()}`, formatNpr(total)],
                ["Advance paid", formatNpr(advance)],
              ]}
              total={["Balance", formatNpr(Math.max(0, total - advance))]}
            />
          )}
          <Button type="submit" size="lg" disabled={create.isPending}>
            {create.isPending ? "Booking" : "Book hall"}
          </Button>
        </CardContent>
      </Card>
    </form>
  )
}
