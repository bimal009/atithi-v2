"use client"

import Image from "next/image"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { ImagePlusIcon, UploadIcon } from "lucide-react"
import { useForm } from "react-hook-form"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { DemoButton } from "@/components/shared/demo-button"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import { InputField, SelectField, TextareaField } from "@/components/shared/form-fields"

import {
  propertyFormSchema,
  propertyTypes,
  provinces,
  type Property,
  type PropertyFormValues,
} from "../schema"

export function PropertyForm({
  property,
  submitLabel,
  isPending,
  onSubmit,
}: {
  property?: Property
  submitLabel: string
  isPending: boolean
  onSubmit: (values: PropertyFormValues) => void
}) {
  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues: property ?? {
      name: "",
      address: "",
      phone: "",
      email: "",
      description: "",
    },
  })

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]"
    >
      <FormCard
        actions={
          <>
            <Link href="/properties" className={buttonVariants({ variant: "outline" })}>
            Cancel
          </Link>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving" : submitLabel}
          </Button>
          </>
        }
      >
        <FormSection title="Basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField control={form.control} name="name" label="Property name" placeholder="For example, Phewa View Hotel" />
            <SelectField control={form.control} name="type" label="Property type" options={propertyTypes} />
            <div className="sm:col-span-2">
              <TextareaField
                control={form.control}
                name="description"
                label="Description"
                description="Shown on your website. Up to 300 characters."
              />
            </div>
          </div>
        </FormSection>
        <FormSection title="Location and contact">
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField control={form.control} name="address" label="Street and ward" placeholder="Street, municipality and ward" />
            <SelectField control={form.control} name="province" label="Province" options={provinces} />
            <InputField control={form.control} name="phone" label="Front desk phone" prefix="+977" type="tel" />
            <InputField control={form.control} name="email" label="Reservation email" type="email" />
          </div>
        </FormSection>
      </FormCard>
      <Card>
        <CardHeader>
          <CardTitle>Cover photo</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-start gap-3">
          {property ? (
            <Image
              src={property.image}
              alt={property.name}
              width={640}
              height={426}
              className="aspect-3/2 w-full rounded-lg object-cover"
            />
          ) : (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ImagePlusIcon />
                </EmptyMedia>
                <EmptyTitle>No photo yet</EmptyTitle>
                <EmptyDescription>JPG or PNG, 1200 px or wider</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
          <DemoButton size="sm">
            <UploadIcon />
            {property ? "Replace" : "Upload"}
          </DemoButton>
        </CardContent>
      </Card>
    </form>
  )
}
