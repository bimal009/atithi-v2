"use client"

import {
  Building2Icon,
  CalendarIcon,
  HashIcon,
  LogInIcon,
  LogOutIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { InputField, SelectField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"

import { useSaveSettings } from "../client/use-settings"
import { generalSchema, type GeneralValues } from "../schema"

export function GeneralForm({ propertyId, values }: { propertyId: string; values: GeneralValues }) {
  const save = useSaveSettings(propertyId)
  const form = useForm<GeneralValues>({
    resolver: zodResolver(generalSchema),
    defaultValues: values,
  })

  return (
    <form
      onSubmit={form.handleSubmit((general) => save.mutate({ general }))}
      noValidate
      className="max-w-5xl"
    >
      <FormCard
        actions={
          <Button type="submit" disabled={save.isPending}>
        Save changes
      </Button>
        }
      >
      <FormSection title="Property">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField control={form.control} name="name" icon={<Building2Icon />} placeholder="Lakeside Retreat" label="Property name" />
          <InputField control={form.control} name="phone" icon={<PhoneIcon />} placeholder="98XXXXXXXX" label="Front desk phone" type="tel" />
          <InputField control={form.control} name="email" icon={<MailIcon />} placeholder="stay@yourhotel.com" label="Reservation email" type="email" />
          <InputField control={form.control} name="address" icon={<MapPinIcon />} placeholder="Lakeside, Pokhara 6" label="Address" />
        </div>
      </FormSection>
      <FormSection title="Day to day">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField control={form.control} name="checkIn" icon={<LogInIcon />} placeholder="2:00 PM" label="Check-in from" />
          <InputField control={form.control} name="checkOut" icon={<LogOutIcon />} placeholder="12:00 PM" label="Check-out by" />
          <SelectField control={form.control} name="invoiceDates" icon={<CalendarIcon />} placeholder="Choose dates" label="Dates on invoices" options={["AD and BS together", "AD only", "BS only"]} />
          <InputField control={form.control} name="prefix" icon={<HashIcon />} placeholder="LR" label="Booking number starts with" />
        </div>
      </FormSection>
      </FormCard>
    </form>
  )
}
