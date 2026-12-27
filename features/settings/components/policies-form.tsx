"use client"

import {
  ClockIcon,
  PercentIcon,
  ScrollTextIcon,
  UserXIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  InputField,
  RadioField,
  SelectField,
  SwitchField,
  TextareaField,
} from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"

import { useSaveSettings } from "../client/use-settings"
import { policiesSchema, type PoliciesValues } from "../schema"

export function PoliciesForm({ propertyId, values }: { propertyId: string; values: PoliciesValues }) {
  const save = useSaveSettings(propertyId)
  const form = useForm<PoliciesValues>({
    resolver: zodResolver(policiesSchema),
    defaultValues: values,
  })
  const takeDeposit = useWatch({ control: form.control, name: "takeDeposit" })

  return (
    <form
      onSubmit={form.handleSubmit((policies) => save.mutate({ policies }))}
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
      <FormSection title="Cancellation">
        <div className="flex flex-col gap-5">
          <RadioField
            control={form.control}
            name="cancellation"
            label="Policy"
            options={[
              { value: "Flexible", description: "Free until 48 hours before check-in, then the first night is charged." },
              { value: "Moderate", description: "Free until 7 days before check-in, then half the stay is charged." },
              { value: "Strict", description: "Free until 30 days before check-in, then the full stay is charged." },
            ]}
          />
          <SelectField control={form.control} name="noShow" icon={<UserXIcon />} placeholder="Choose a charge" label="No-show charge" options={["First night", "Full stay"]} />
        </div>
      </FormSection>
      <FormSection title="Deposit">
        <div className="flex flex-col gap-4">
          <SwitchField control={form.control} name="takeDeposit" label="Take a deposit on direct bookings" />
          {takeDeposit && (
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField control={form.control} name="deposit" icon={<PercentIcon />} placeholder="30" label="Deposit" type="number" suffix="%" />
              <InputField control={form.control} name="releaseAfter" icon={<ClockIcon />} placeholder="24" label="Release unpaid bookings after" type="number" suffix="hours" />
            </div>
          )}
        </div>
      </FormSection>
      <FormSection title="House rules">
        <TextareaField control={form.control} name="houseRules" icon={<ScrollTextIcon />} placeholder="No smoking in rooms. Quiet hours from 10 PM to 6 AM." label="Guests see these before they pay" rows={4} />
      </FormSection>
      </FormCard>
    </form>
  )
}
