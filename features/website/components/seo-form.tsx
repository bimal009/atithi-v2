"use client"

import {
  HeadingIcon,
  TextIcon,
} from "lucide-react"
import Image from "next/image"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField, SwitchField, TextareaField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import { SectionCard } from "@/components/shared/section-card"

import { useSaveWebsite } from "../client/use-website"
import { seoSchema, type SeoValues } from "../schema"

export function SeoForm({ propertyId, seo, domain }: { propertyId: string; seo: SeoValues; domain: string }) {
  const save = useSaveWebsite(propertyId)
  const form = useForm<SeoValues>({
    resolver: zodResolver(seoSchema),
    defaultValues: seo,
    mode: "onChange",
  })
  const [title, description] = useWatch({ control: form.control, name: ["title", "description"] })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate({ seo: values }, {
      onSuccess: () => toast.add({ title: "Changes saved", type: "success" }),
    })
  )

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]"
    >
      <FormCard
        actions={
          <Button type="submit" disabled={save.isPending}>
          Save changes
        </Button>
        }
      >
        <FormSection title="Home page">
          <div className="flex flex-col gap-4">
            <InputField control={form.control} name="title" icon={<HeadingIcon />} placeholder="Lakeside Retreat, Pokhara" label="Title" description={`${title.length} of 60 characters.`} />
            <TextareaField control={form.control} name="description" icon={<TextIcon />} placeholder="A quiet lakeside hotel in Pokhara. Book directly." label="Description" description={`${description.length} of 155 characters.`} />
          </div>
        </FormSection>
        <FormSection title="Options">
          <SwitchField control={form.control} name="indexed" label="Let search engines list this site" />
          <SwitchField control={form.control} name="hotelData" label="Tell Google about rooms and prices" description="Adds hotel details to each page." />
        </FormSection>
      </FormCard>
      <div className="flex flex-col gap-5">
        <SectionCard title="In search results">
          <p className="text-xs text-muted-foreground">{domain}</p>
          <p className="mt-1 text-base font-medium text-info">{title}</p>
          <p className="mt-1 text-muted-foreground">{description}</p>
        </SectionCard>
        <SectionCard title="When someone shares the link">
          <div className="overflow-hidden rounded-lg border">
            <Image
              src="/images/himalayan.jpg"
              alt="Share image"
              width={800}
              height={420}
              className="aspect-[1.91/1] w-full object-cover"
            />
            <div className="bg-background p-3">
              <p className="text-xs text-muted-foreground">{domain}</p>
              <p className="font-semibold">{title}</p>
            </div>
          </div>
        </SectionCard>
      </div>
    </form>
  )
}
