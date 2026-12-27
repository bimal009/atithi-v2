"use client"

import {
  ClockIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { CheckboxField, SelectField, SwitchField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"

import { useSaveSettings } from "../client/use-settings"
import { securitySchema, type SecurityValues } from "../schema"

export function SecurityForm({ propertyId, values }: { propertyId: string; values: SecurityValues }) {
  const save = useSaveSettings(propertyId)
  const form = useForm<SecurityValues>({
    resolver: zodResolver(securitySchema),
    defaultValues: values,
  })

  return (
    <form
      onSubmit={form.handleSubmit((security) => save.mutate({ security }))}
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
      <FormSection title="Signing in">
        <div className="flex flex-col gap-4">
          <div>
            <SwitchField control={form.control} name="twoStep" label="Two-step login for managers and front desk" description="3 of 3 people have set it up." />
            <SwitchField control={form.control} name="hotelNetworkOnly" label="Front desk can log in only from the hotel network" />
          </div>
          <SelectField control={form.control} name="logoutAfter" icon={<ClockIcon />} placeholder="Choose a time" label="Log out shared computers after" options={["15 minutes", "30 minutes", "1 hour"]} />
        </div>
      </FormSection>
      <FormSection title="Sensitive actions" description="Ask for a manager PIN first">
        <div className="grid gap-3 sm:grid-cols-3">
          <CheckboxField control={form.control} name="pinForRefunds" label="Refund a payment" />
          <CheckboxField control={form.control} name="pinForDiscounts" label="Give over 10% discount" />
          <CheckboxField control={form.control} name="pinForExport" label="Export the guest list" />
        </div>
      </FormSection>
      <FormSection title="Guest data">
        <SwitchField control={form.control} name="hideIdPhotos" label="Hide ID photos after check-out" description="Kept for 90 days, then deleted." />
        <SwitchField control={form.control} name="hidePhones" label="Hide phone numbers from housekeeping" />
      </FormSection>
      </FormCard>
    </form>
  )
}
