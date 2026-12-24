"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"

import { useSaveOrganization } from "../client/use-organization"
import { organizationSchema, type OrganizationValues } from "../schema"

export function OrganizationForm({ organization }: { organization: OrganizationValues }) {
  const save = useSaveOrganization()
  const form = useForm<OrganizationValues>({
    resolver: zodResolver(organizationSchema),
    defaultValues: organization,
  })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: () => toast.add({ title: "Changes saved", type: "success" }),
    })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-5xl">
      <FormCard
        actions={
          <Button type="submit" disabled={save.isPending}>
        Save changes
      </Button>
        }
      >
      <FormSection title="Legal">
        <div className="grid gap-4 sm:grid-cols-3">
          <InputField control={form.control} name="name" label="Registered name" />
          <InputField control={form.control} name="pan" label="PAN or VAT number" />
          <InputField control={form.control} name="registration" label="Company registration" />
        </div>
      </FormSection>
      <FormSection title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField control={form.control} name="phone" label="Office phone" type="tel" />
          <InputField control={form.control} name="email" label="Billing email" type="email" />
          <div className="sm:col-span-2">
            <InputField control={form.control} name="address" label="Address" />
          </div>
        </div>
      </FormSection>
      </FormCard>
    </form>
  )
}
