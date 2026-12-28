"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  HeadingIcon,
  LinkIcon,
  MousePointerClickIcon,
  PlusIcon,
  TextIcon,
  TrashIcon,
  UserIcon,
  XIcon,
} from "lucide-react"
import { Controller, useFieldArray, useForm } from "react-hook-form"

import { Button, buttonVariants } from "@/components/ui/button"
import { Field, FieldLabel, FieldTitle } from "@/components/ui/field"
import { toast } from "@/components/ui/toast"
import { InputField, SwitchField, TextareaField } from "@/components/shared/form-fields"
import { ImageUploader } from "@/components/shared/image-uploader"
import { useDeleteImage, useUploadImage } from "@/features/image/client/use-images"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import type { Property } from "@/features/properties/api/properties"

import { websiteTemplates } from "../api/website"
import { useSaveWebsite } from "../client/use-website"
import {
  defaultSiteColors,
  MAX_GALLERY_IMAGES,
  websiteFormSchema,
  type WebsiteFormValues,
  type WebsiteTemplate,
} from "../schema"
import { PublishDialog } from "./publish-dialog"
import { TemplateThumbnail } from "./template-thumbnail"

const COLORS = [
  ["primary", "Primary", "Buttons and highlights"],
  ["secondary", "Secondary", "Cards"],
  ["background", "Background", "The page"],
  ["text", "Text", "Words, search bar and footer"],
] as const

// The photos of one section. They upload as soon as they are picked and are
// kept when the draft is saved.
function Photos({
  ids,
  max,
  urls,
  onUploaded,
  onChange,
}: {
  ids: string[]
  max: number
  urls: Record<string, string>
  onUploaded: (id: string, url: string) => void
  onChange: (next: (ids: string[]) => string[]) => void
}) {
  const upload = useUploadImage()

  async function add(files: File[]) {
    for (const file of files) {
      try {
        const { id, url } = await upload.mutateAsync(file)
        onUploaded(id, url)
        onChange((current) => [...current, id].slice(-max))
      } catch {
        // The upload hook already shows the error.
      }
    }
  }

  return (
    <>
      {ids.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {ids.map((id) => (
            <li key={id} className="relative">
              {urls[id] && (
                <Image src={urls[id]} alt="" width={320} height={320} className="aspect-square w-full rounded-lg border object-cover" />
              )}
              <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                className="absolute top-2 right-2 rounded-full"
                aria-label="Remove photo"
                onClick={() => onChange((current) => current.filter((item) => item !== id))}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {ids.length < max && (
        <ImageUploader files={[]} onChange={add} maxFiles={max - ids.length} disabled={upload.isPending} />
      )}
      {upload.isPending && <p role="status" className="text-sm text-muted-foreground">Uploading</p>}
    </>
  )
}

export function WebsiteEditor({
  propertyId,
  content,
  template,
  property,
  images,
}: {
  propertyId: string
  content: WebsiteFormValues
  template: WebsiteTemplate["id"]
  property: Property
  images: { id: string; url: string }[]
}) {
  const [chosen, setChosen] = useState(template)
  const save = useSaveWebsite(propertyId)
  const deleteImage = useDeleteImage()
  const [urls, setUrls] = useState<Record<string, string>>(() =>
    Object.fromEntries(images.map((image) => [image.id, image.url])),
  )
  // Uploaded here and not saved yet, so removing one can delete it right away.
  const [fresh, setFresh] = useState<string[]>([])
  const uploaded = (id: string, url: string) => {
    setUrls((current) => ({ ...current, [id]: url }))
    setFresh((current) => [...current, id])
  }
  const removed = (before: string[], after: string[]) => {
    for (const id of before) if (!after.includes(id) && fresh.includes(id)) deleteImage.mutate(id)
  }
  const form = useForm<WebsiteFormValues>({
    resolver: zodResolver(websiteFormSchema),
    defaultValues: content,
  })
  const { control } = form
  const menu = useFieldArray({ control, name: "menu.items" })
  const highlights = useFieldArray({ control, name: "about.highlights" })
  const reviews = useFieldArray({ control, name: "reviews.items" })
  const changed = form.formState.isDirty || chosen !== template

  const onSubmit = form.handleSubmit((data) =>
    save.mutate(
      { content: data, template: chosen },
      {
        onSuccess: () => {
          form.reset(data)
          setFresh([])
          toast.add({ title: "Draft saved", type: "success" })
        },
      },
    ),
  )

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b bg-card px-4 py-2.5 md:px-6">
        <Link
          href={`/properties/${propertyId}/website`}
          aria-label="Back to website"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <ArrowLeftIcon />
        </Link>
        <h1 className="flex-1 truncate text-lg font-semibold tracking-tight">{property.name} website</h1>
        <PublishDialog propertyId={propertyId} />
      </header>

      <form onSubmit={onSubmit} noValidate className="mx-auto w-full max-w-4xl p-4 md:p-8">
        <FormCard
          actions={
            <Button type="submit" disabled={!changed || save.isPending}>
              {changed ? "Save draft" : "Saved"}
            </Button>
          }
        >
          <FormSection title="Template">
            <div className="grid gap-4 sm:grid-cols-2">
              {websiteTemplates.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === chosen}
                  onClick={() => setChosen(item.id)}
                  className="overflow-hidden rounded-xl border text-left aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary"
                >
                  <TemplateThumbnail />
                  <span className="flex items-center justify-between gap-2 border-t p-3 font-medium">
                    {item.name}
                    {item.id === chosen && <CheckIcon className="size-4 text-primary" />}
                  </span>
                </button>
              ))}
            </div>
          </FormSection>

          <FormSection title="Colours">
            <div className="grid gap-4 sm:grid-cols-2">
              {COLORS.map(([key, label, use]) => (
                <Controller
                  key={key}
                  control={control}
                  name={`colors.${key}`}
                  render={({ field }) => (
                    <Field orientation="horizontal">
                      <input
                        {...field}
                        id={field.name}
                        type="color"
                        className="size-10 shrink-0 cursor-pointer rounded-lg border bg-card p-1"
                      />
                      <FieldLabel htmlFor={field.name} className="flex-col items-start gap-0">
                        {label}
                        <span className="text-xs font-normal text-muted-foreground">{use}</span>
                      </FieldLabel>
                    </Field>
                  )}
                />
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-self-start"
                onClick={() => form.setValue("colors", defaultSiteColors, { shouldDirty: true })}
              >
                Use default colours
              </Button>
            </div>
          </FormSection>

          <FormSection title="Menu">
            <div className="flex flex-col gap-4">
              {menu.fields.map((item, index) => (
                <div key={item.id} className="flex items-end gap-2">
                  <InputField control={control} name={`menu.items.${index}.label`} icon={<LinkIcon />} placeholder="Rooms" label={`Item ${index + 1}`} />
                  <Button type="button" variant="ghost" size="icon" aria-label={`Remove item ${index + 1}`} onClick={() => menu.remove(index)}>
                    <TrashIcon />
                  </Button>
                </div>
              ))}
              {menu.fields.length < 6 && (
                <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => menu.append({ label: "New page" })}>
                  <PlusIcon />
                  Add menu item
                </Button>
              )}
              <InputField control={control} name="menu.button" icon={<MousePointerClickIcon />} placeholder="Book now" label="Button text" />
            </div>
          </FormSection>

          <FormSection title="Top of page">
            <div className="flex flex-col gap-4">
              <InputField control={control} name="hero.heading" icon={<HeadingIcon />} placeholder="Wake up to the lake" label="Heading" />
              <TextareaField control={control} name="hero.text" icon={<TextIcon />} placeholder="One or two lines about your hotel." label="Text" />
              <Controller
                control={control}
                name="hero.imageId"
                render={({ field }) => (
                  <Field>
                    <FieldTitle>Photo (the property cover if empty)</FieldTitle>
                    <Photos
                      ids={field.value ? [field.value] : []}
                      max={1}
                      urls={urls}
                      onUploaded={uploaded}
                      onChange={(next) => {
                        const before = form.getValues("hero.imageId")
                        const after = next(before ? [before] : [])
                        removed(before ? [before] : [], after)
                        field.onChange(after[0] ?? null)
                      }}
                    />
                  </Field>
                )}
              />
            </div>
          </FormSection>

          <FormSection title="About">
            <div className="flex flex-col gap-4">
              <SwitchField control={control} name="about.visible" label="Show this section" />
              <InputField control={control} name="about.heading" icon={<HeadingIcon />} placeholder="A comfortable stay" label="Heading" />
              <InputField control={control} name="about.subheading" icon={<HeadingIcon />} placeholder="beside the lake" label="Second line" />
              <TextareaField control={control} name="about.text" icon={<TextIcon />} placeholder="What makes a stay here good." label="Text" rows={4} />
              <Controller
                control={control}
                name="about.imageId"
                render={({ field }) => (
                  <Field>
                    <FieldTitle>Photo (a room photo if empty)</FieldTitle>
                    <Photos
                      ids={field.value ? [field.value] : []}
                      max={1}
                      urls={urls}
                      onUploaded={uploaded}
                      onChange={(next) => {
                        const before = form.getValues("about.imageId")
                        const after = next(before ? [before] : [])
                        removed(before ? [before] : [], after)
                        field.onChange(after[0] ?? null)
                      }}
                    />
                  </Field>
                )}
              />
              <InputField control={control} name="about.years" icon={<CalendarIcon />} placeholder="12" label="Years of hosting (optional)" type="number" min={1} />
              {highlights.fields.map((item, index) => (
                <div key={item.id} className="flex flex-col gap-4 rounded-xl border p-4">
                  <InputField control={control} name={`about.highlights.${index}.title`} icon={<HeadingIcon />} placeholder="Home cooked food" label={`Highlight ${index + 1}`} />
                  <InputField control={control} name={`about.highlights.${index}.text`} icon={<TextIcon />} placeholder="Breakfast from our own kitchen." label="Text" />
                  <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => highlights.remove(index)}>
                    <TrashIcon />
                    Remove
                  </Button>
                </div>
              ))}
              {highlights.fields.length < 2 && (
                <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => highlights.append({ title: "", text: "" })}>
                  <PlusIcon />
                  Add highlight
                </Button>
              )}
            </div>
          </FormSection>

          <FormSection title="Rooms" description="Names, photos and prices come from Room types.">
            <div className="flex flex-col gap-4">
              <SwitchField control={control} name="rooms.visible" label="Show this section" />
              <SwitchField control={control} name="rooms.showPrice" label="Show starting price" />
              <InputField control={control} name="rooms.heading" icon={<HeadingIcon />} placeholder="Our rooms" label="Heading" />
              <InputField control={control} name="rooms.text" icon={<TextIcon />} placeholder="Every room has hot water and Wi-Fi." label="Text" />
            </div>
          </FormSection>

          <FormSection title="Gallery" description={`Up to ${MAX_GALLERY_IMAGES} photos. Hidden while empty.`}>
            <div className="flex flex-col gap-4">
              <SwitchField control={control} name="gallery.visible" label="Show this section" />
              <InputField control={control} name="gallery.heading" icon={<HeadingIcon />} placeholder="Gallery" label="Heading" />
              <Controller
                control={control}
                name="gallery.imageIds"
                render={({ field }) => (
                  <Field>
                    <FieldTitle>Photos</FieldTitle>
                    <Photos
                      ids={field.value}
                      max={MAX_GALLERY_IMAGES}
                      urls={urls}
                      onUploaded={uploaded}
                      onChange={(next) => {
                        // Read at call time: several uploads finish one after another.
                        const before = form.getValues("gallery.imageIds")
                        const after = next(before)
                        removed(before, after)
                        field.onChange(after)
                      }}
                    />
                  </Field>
                )}
              />
            </div>
          </FormSection>

          <FormSection title="Reviews" description="Add only what real guests said. Hidden while empty.">
            <div className="flex flex-col gap-4">
              <SwitchField control={control} name="reviews.visible" label="Show this section" />
              <InputField control={control} name="reviews.heading" icon={<HeadingIcon />} placeholder="What guests say" label="Heading" />
              {reviews.fields.map((item, index) => (
                <div key={item.id} className="flex flex-col gap-4 rounded-xl border p-4">
                  <TextareaField control={control} name={`reviews.items.${index}.quote`} icon={<TextIcon />} placeholder="What the guest said" label={`Review ${index + 1}`} rows={2} />
                  <InputField control={control} name={`reviews.items.${index}.name`} icon={<UserIcon />} placeholder="Guest name" label="Name" />
                  <InputField control={control} name={`reviews.items.${index}.from`} icon={<TextIcon />} placeholder="Kathmandu" label="From (optional)" />
                  <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => reviews.remove(index)}>
                    <TrashIcon />
                    Remove
                  </Button>
                </div>
              ))}
              {reviews.fields.length < 3 && (
                <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => reviews.append({ quote: "", name: "", from: "" })}>
                  <PlusIcon />
                  Add review
                </Button>
              )}
            </div>
          </FormSection>

          <FormSection title="Closing" description="The address, phone and email below it come from property settings.">
            <div className="flex flex-col gap-4">
              <SwitchField control={control} name="closing.visible" label="Show this section" />
              <InputField control={control} name="closing.heading" icon={<HeadingIcon />} placeholder="Book your stay" label="Heading" />
              <InputField control={control} name="closing.text" icon={<TextIcon />} placeholder="Book directly with us." label="Text" />
            </div>
          </FormSection>
        </FormCard>
      </form>
    </div>
  )
}
