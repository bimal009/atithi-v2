"use client"

import {
  PercentIcon,
  ReceiptTextIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { PriceLines } from "@/components/shared/description-list"
import { InputField, RadioField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import { SectionCard } from "@/components/shared/section-card"
import { formatNpr, formatNumber } from "@/lib/format"

import { useSaveSettings } from "../client/use-settings"
import { taxesSchema, type TaxesValues } from "../schema"

const ROOM = 6400

export function TaxesForm({ propertyId, values }: { propertyId: string; values: TaxesValues }) {
  const save = useSaveSettings(propertyId)
  const form = useForm<TaxesValues>({
    resolver: zodResolver(taxesSchema),
    defaultValues: values,
  })
  const [serviceCharge, vat] = useWatch({
    control: form.control,
    name: ["serviceCharge", "vat"],
  })

  const service = (ROOM * (serviceCharge || 0)) / 100
  const tax = ((ROOM + service) * (vat || 0)) / 100

  return (
    <form
      onSubmit={form.handleSubmit((taxes) => save.mutate({ taxes }))}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]"
    >
      <FormCard
        actions={
          <Button type="submit" disabled={save.isPending}>
            Save changes
          </Button>
        }
      >
        <FormSection title="Rates" description="Added in this order on every bill">
          <div className="flex flex-col gap-4">
            <InputField control={form.control} name="serviceCharge" icon={<PercentIcon />} placeholder="10" label="Service charge" type="number" suffix="%" />
            <InputField control={form.control} name="vat" icon={<PercentIcon />} placeholder="13" label="VAT" type="number" suffix="%" />
            <InputField control={form.control} name="vatNumber" icon={<ReceiptTextIcon />} placeholder="123456789" label="VAT number on invoices" />
          </div>
        </FormSection>
        <FormSection title="How prices are shown">
        <RadioField
          control={form.control}
          name="display"
          label="On your website"
          options={[
            { value: "With tax on the website", description: `Guests see ${formatNumber(ROOM + service + tax)}.` },
            { value: "Before tax on the website", description: `Guests see ${formatNumber(ROOM)} plus tax.` },
          ]}
        />
        </FormSection>
      </FormCard>
        <SectionCard title="Example bill" description="Standard Garden, one night">
          <PriceLines
            items={[
              ["Room", formatNumber(ROOM)],
              [`Service charge ${serviceCharge || 0}%`, formatNumber(service)],
              [`VAT ${vat || 0}%`, formatNumber(tax)],
            ]}
            total={["Guest pays", formatNpr(ROOM + service + tax)]}
          />
        </SectionCard>
    </form>
  )
}
