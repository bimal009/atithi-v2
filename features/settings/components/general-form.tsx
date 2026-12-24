"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { InputField, SelectField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"

import { useSaveSettings } from "../client/use-settings"
import { generalSchema, type GeneralValues } from "../schema"

export function GeneralForm({ values }: { values: GeneralValues }) {
  const save = useSaveSettings()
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
          <InputField control={form.control} name="name" label="Property name" />
          <InputField control={form.control} name="phone" label="Front desk phone" type="tel" />
          <InputField control={form.control} name="email" label="Reservation email" type="email" />
          <InputField control={form.control} name="address" label="Address" />
        </div>
      </FormSection>
      <FormSection title="Day to day">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField control={form.control} name="checkIn" label="Check-in from" />
          <InputField control={form.control} name="checkOut" label="Check-out by" />
          <SelectField control={form.control} name="invoiceDates" label="Dates on invoices" options={["AD and BS together", "AD only", "BS only"]} />
          <InputField control={form.control} name="prefix" label="Booking number starts with" />
        </div>
      </FormSection>
      </FormCard>
    </form>
  )
}
