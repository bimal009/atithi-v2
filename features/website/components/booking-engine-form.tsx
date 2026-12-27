"use client"

import {
  CoinsIcon,
  PercentIcon,
  ReceiptIcon,
} from "lucide-react"
import Image from "next/image"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { PriceLines } from "@/components/shared/description-list"
import { InputField, SelectField, SwitchField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import { SectionCard } from "@/components/shared/section-card"
import { formatNpr, formatNumber } from "@/lib/format"

import { useSaveWebsite } from "../client/use-website"
import { bookingEngineSchema, type BookingEngineValues } from "../schema"

const STAY = 12800

export function BookingEngineForm({ propertyId, settings }: { propertyId: string; settings: BookingEngineValues }) {
  const save = useSaveWebsite(propertyId)
  const form = useForm<BookingEngineValues>({
    resolver: zodResolver(bookingEngineSchema),
    defaultValues: settings,
  })
  const discount = useWatch({ control: form.control, name: "discount" })

  const discountAmount = (STAY * (discount || 0)) / 100
  const taxes = (STAY - discountAmount) * (1.1 * 1.13 - 1)
  const total = STAY - discountAmount + taxes

  const onSubmit = form.handleSubmit((values) =>
    save.mutate({ bookingEngine: values }, {
      onSuccess: () => toast.add({ title: "Settings saved", type: "success" }),
    })
  )

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]"
    >
      <FormCard
        actions={
          <Button type="submit" disabled={save.isPending}>
          Save settings
        </Button>
        }
      >
        <FormSection title="Booking steps" description="Guests pay you at the property. The website does not take payments.">
          <SwitchField control={form.control} name="arrivalTime" label="Ask for arrival time" />
          <SwitchField control={form.control} name="idNumber" label="Ask for ID number" description="Often makes guests give up. You can check it at the desk." />
        </FormSection>
        <FormSection title="What to show">
          <div className="grid gap-4 sm:grid-cols-3">
            <SelectField control={form.control} name="prices" icon={<ReceiptIcon />} placeholder="Choose how prices show" label="Prices" options={["Total with tax", "Before tax"]} />
            <SelectField control={form.control} name="secondCurrency" icon={<CoinsIcon />} placeholder="Choose a currency" label="Second currency" options={["None", "USD, for guidance", "INR, for guidance"]} />
            <InputField control={form.control} name="discount" icon={<PercentIcon />} placeholder="5" label="Direct booking discount" type="number" suffix="%" />
          </div>
        </FormSection>
      </FormCard>
      <SectionCard title="Preview" description="26 to 28 December, 2 adults">
        <div className="flex flex-col gap-3">
          <Image
            src="/images/standard.jpg"
            alt="Standard Garden"
            width={640}
            height={320}
            className="aspect-2/1 w-full rounded-lg object-cover"
          />
          <p className="font-semibold">Standard Garden</p>
          <PriceLines
            items={[
              ["2 nights", formatNumber(STAY)],
              [`Direct discount ${discount || 0}%`, `- ${formatNumber(discountAmount)}`],
              ["Service and VAT", formatNumber(taxes)],
            ]}
            total={["Total", formatNpr(total)]}
          />
          <span
            data-site-theme="forest"
            className="rounded-full bg-primary py-2.5 text-center font-medium text-primary-foreground"
          >
            Book now
          </span>
        </div>
      </SectionCard>
    </form>
  )
}
