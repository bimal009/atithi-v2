"use client"

import {
  LanguagesIcon,
  MailIcon,
  UserIcon,
} from "lucide-react"
import Image from "next/image"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { PriceLines } from "@/components/shared/description-list"
import { InputField, SelectField } from "@/components/shared/form-fields"
import { SectionCard } from "@/components/shared/section-card"
import { formatNpr } from "@/lib/format"

import { useSaveIntegration } from "../client/use-integrations"
import { emailSchema, type EmailValues } from "../schema"

export function EmailForm({ id, settings }: { id: string; settings: EmailValues }) {
  const save = useSaveIntegration(id)
  const form = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: settings,
  })
  const [fromName, fromAddress] = useWatch({
    control: form.control,
    name: ["fromName", "fromAddress"],
  })

  return (
    <form
      onSubmit={form.handleSubmit((values) => save.mutate(values))}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px]"
    >
      <SectionCard title="Sender">
        <div className="flex flex-col gap-4">
          <InputField control={form.control} name="fromName" icon={<UserIcon />} placeholder="Lakeside Retreat" label="From name" />
          <InputField control={form.control} name="fromAddress" icon={<MailIcon />} placeholder="stay@yourhotel.com" label="From address" type="email" />
          <SelectField control={form.control} name="language" icon={<LanguagesIcon />} placeholder="Choose a language" label="Footer language" options={["English", "Nepali"]} />
          <Button type="submit" className="self-end" disabled={save.isPending}>
            Save changes
          </Button>
        </div>
      </SectionCard>
      <SectionCard title="Preview" description={`${fromName} <${fromAddress}>`}>
        <div className="overflow-hidden rounded-lg border">
          <Image
            src="/images/himalayan.jpg"
            alt=""
            width={800}
            height={350}
            className="aspect-16/7 w-full object-cover"
          />
          <div className="flex flex-col gap-3 p-5">
            <p className="text-lg font-semibold">Your stay is confirmed, Prakash</p>
            <PriceLines
              items={[
                ["Check-in", "Wed 23 Dec, from 14:00"],
                ["Check-out", "Sun 27 Dec, by 11:00"],
                ["Room", "Family Suite"],
                ["Paid", formatNpr(24611)],
              ]}
              total={["Due at property", formatNpr(57427)]}
            />
          </div>
        </div>
      </SectionCard>
    </form>
  )
}
