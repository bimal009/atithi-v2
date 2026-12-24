"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { InputField, SelectField, TextareaField } from "@/components/shared/form-fields"
import { districts, propertyTypes } from "@/features/properties/schema"

import { useSaveStep } from "../client/use-onboarding"
import { propertyStepSchema, type PropertyStep } from "../schema"
import { StepShell } from "./step-shell"

export function PropertyStepForm({ values }: { values: PropertyStep }) {
  const save = useSaveStep("/onboarding/rooms")
  const form = useForm<PropertyStep>({
    resolver: zodResolver(propertyStepSchema),
    defaultValues: values,
  })

  return (
    <StepShell
      step={1}
      title="Add your property"
      description="Guests see this on your website."
      isPending={save.isPending}
      onSubmit={form.handleSubmit((property) => save.mutate({ property }))}
    >
      <div className="grid gap-4 sm:grid-cols-2">
          <InputField control={form.control} name="name" label="Property name" />
          <SelectField control={form.control} name="type" label="Property type" options={propertyTypes} />
          <InputField control={form.control} name="address" label="Street and ward" />
          <SelectField control={form.control} name="district" label="District" options={districts} />
          <InputField control={form.control} name="phone" label="Front desk phone" prefix="+977" type="tel" />
          <InputField control={form.control} name="email" label="Reservation email" type="email" />
          <div className="sm:col-span-2">
            <TextareaField control={form.control} name="description" label="Short description" />
          </div>
      </div>
    </StepShell>
  )
}
