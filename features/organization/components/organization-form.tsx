"use client"

import {
  Building2Icon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ReceiptTextIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"

import { useSaveOrganization } from "../client/use-organization"
import { updateOrganizationSchema, type UpdateOrganization } from "../schema"

export function OrganizationForm({ organization }: { organization: UpdateOrganization }) {
  const save = useSaveOrganization()
  const form = useForm<UpdateOrganization>({
    resolver: zodResolver(updateOrganizationSchema),
    defaultValues: organization,
  })

  const onSubmit = form.handleSubmit((values) => {
    toast
      .promise(save.mutateAsync(values), {
        loading: { title: "Saving changes", type: "loading" },
        success: { title: "Changes saved", type: "success" },
        error: (error: Error) => ({ title: error.message, type: "error" }),
      })
      .catch(() => {}) // the toast already shows the error
  })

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
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField control={form.control} name="name" icon={<Building2Icon />} placeholder="Lakeside Hospitality Pvt. Ltd." label="Registered name" />
          <InputField control={form.control} name="panNumber" icon={<ReceiptTextIcon />} placeholder="123456789" label="PAN or VAT number" inputMode="numeric" maxLength={9} />
        </div>
      </FormSection>
      <FormSection title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField control={form.control} name="phone" icon={<PhoneIcon />} placeholder="98XXXXXXXX" label="Office phone" type="tel" prefix="+977" inputMode="numeric" maxLength={10} />
          <InputField control={form.control} name="email" icon={<MailIcon />} placeholder="accounts@yourhotel.com" label="Billing email" type="email" />
          <div className="sm:col-span-2">
            <InputField control={form.control} name="address" icon={<MapPinIcon />} placeholder="Lakeside, Pokhara 6" label="Address" />
          </div>
        </div>
      </FormSection>
      </FormCard>
    </form>
  )
}
