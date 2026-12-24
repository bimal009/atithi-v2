"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { InputField, RadioField } from "@/components/shared/form-fields"

import { useSaveStep } from "../client/use-onboarding"
import { organizationStepSchema, type OrganizationStep } from "../schema"
import { StepShell } from "./step-shell"

export function OrganizationStepForm({ values }: { values: OrganizationStep }) {
  const save = useSaveStep("/onboarding/property")
  const form = useForm<OrganizationStep>({
    resolver: zodResolver(organizationStepSchema),
    defaultValues: values,
  })

  return (
    <StepShell
      step={0}
      title="Tell us about your business"
      description="This appears on invoices and is shared by all your properties."
      isPending={save.isPending}
      onSubmit={form.handleSubmit((organization) => save.mutate({ organization }))}
    >
      <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField control={form.control} name="name" label="Registered business name" />
            <InputField control={form.control} name="pan" label="PAN or VAT number" />
            <InputField control={form.control} name="phone" label="Business phone" prefix="+977" type="tel" />
            <InputField control={form.control} name="email" label="Billing email" type="email" />
          </div>
          <RadioField
            control={form.control}
            name="size"
            label="How many properties do you run?"
            options={[{ value: "Just one" }, { value: "2 to 5" }, { value: "6 or more" }]}
          />
      </div>
    </StepShell>
  )
}
