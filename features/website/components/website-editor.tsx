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
  MailIcon,
  MapIcon,
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
} from "lucide-react"
import { Controller, useFieldArray, useForm } from "react-hook-form"

import { Button, buttonVariants } from "@/components/ui/button"
import { Field, FieldLabel, FieldTitle } from "@/components/ui/field"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { InputField, SelectField, SwitchField, TextareaField } from "@/components/shared/form-fields"
import { ImageUploader } from "@/components/shared/image-uploader"
import { useDeleteImage, useUploadImage } from "@/features/image/client/use-images"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import type { Property } from "@/features/properties/api/properties"

import { websiteTemplates } from "../api/website"
import { useSaveWebsite } from "../client/use-website"
import {
  defaultSiteColors,
  MAX_GALLERY_IMAGES,
  MAX_GALLERY_SECTIONS,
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
  contain = false,
  urls,
  onUploaded,
  onChange,
}: {
  ids: string[]
  max: number
  contain?: boolean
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
                <Image src={urls[id]} alt="" width={320} height={320} className={cn("aspect-square w-full rounded-lg border", contain ? "object-contain" : "object-cover")} />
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
  const sections = useFieldArray({ control, name: "gallery.sections" })
  const info = useFieldArray({ control, name: "info.items" })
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

          <FormSection title="Logo and name" description="Shown in the menu and the footer. A wide or square PNG with a clear background works best.">
            <div className="flex flex-col gap-4">
              <SelectField control={control} name="brand.show" label="Show" options={["both", "logo", "name"]} labels={{ both: "Logo and name", logo: "Logo only", name: "Name only" }} />
              <Controller
                control={control}
                name="brand.logoId"
                render={({ field }) => (
                  <Field>
                    <FieldTitle>Logo</FieldTitle>
                    <Photos
                      ids={field.value ? [field.value] : []}
                      max={1}
                      contain
                      urls={urls}
                      onUploaded={uploaded}
                      onChange={(next) => {
                        const before = form.getValues("brand.logoId")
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

          <FormSection title="Amenities" description="The list comes from your property settings. Hidden while empty.">
            <div className="flex flex-col gap-4">
              <SwitchField control={control} name="amenities.visible" label="Show this section" />
              <InputField control={control} name="amenities.heading" icon={<HeadingIcon />} placeholder="Everything you need for your stay" label="Heading" />
            </div>
          </FormSection>

          <FormSection title="Venues and halls" description="Names, photos and prices come from Venues. Hidden while empty.">
            <div className="flex flex-col gap-4">
              <SwitchField control={control} name="venues.visible" label="Show this section" />
              <InputField control={control} name="venues.heading" icon={<HeadingIcon />} placeholder="Celebrations and gatherings" label="Heading" />
            </div>
          </FormSection>

          <FormSection
            title="Gallery"
            description={`Its own page on your website. Group photos into sections such as Rooms, Gym or Surroundings, up to ${MAX_GALLERY_IMAGES} in each.`}
          >
            <div id="gallery" className="flex flex-col gap-4">
              <SwitchField control={control} name="gallery.visible" label="Show the gallery" />
              <InputField control={control} name="gallery.heading" icon={<HeadingIcon />} placeholder="Gallery" label="Heading" />
              {sections.fields.map((item, index) => (
                <div key={item.id} className="flex flex-col gap-4 rounded-xl border p-4">
                  <InputField control={control} name={`gallery.sections.${index}.name`} icon={<HeadingIcon />} placeholder="Rooms, Gym, Surroundings" label="Section name" />
                  <Controller
                    control={control}
                    name={`gallery.sections.${index}.imageIds`}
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
                            const before = form.getValues(`gallery.sections.${index}.imageIds`)
                            const after = next(before)
                            removed(before, after)
                            field.onChange(after)
                          }}
                        />
                      </Field>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="self-start"
                    onClick={() => {
                      removed(form.getValues(`gallery.sections.${index}.imageIds`), [])
                      sections.remove(index)
                    }}
                  >
                    <TrashIcon />
                    Remove section
                  </Button>
                </div>
              ))}
              {sections.fields.length < MAX_GALLERY_SECTIONS && (
                <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => sections.append({ name: "", imageIds: [] })}>
                  <PlusIcon />
                  Add section
                </Button>
              )}
            </div>
          </FormSection>

          <FormSection title="Testimonials" description="Add only what real guests said. Hidden while empty.">
            <div className="flex flex-col gap-4">
              <SwitchField control={control} name="reviews.visible" label="Show this section" />
              <InputField control={control} name="reviews.heading" icon={<HeadingIcon />} placeholder="What guests say" label="Heading" />
              {reviews.fields.map((item, index) => (
                <div key={item.id} className="flex flex-col gap-4 rounded-xl border p-4">
                  <TextareaField control={control} name={`reviews.items.${index}.quote`} icon={<TextIcon />} placeholder="What the guest said" label={`Testimonial ${index + 1}`} rows={2} />
                  <InputField control={control} name={`reviews.items.${index}.name`} icon={<UserIcon />} placeholder="Guest name" label="Name" />
                  <InputField control={control} name={`reviews.items.${index}.from`} icon={<TextIcon />} placeholder="Kathmandu" label="From (optional)" />
                  <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => reviews.remove(index)}>
                    <TrashIcon />
                    Remove
                  </Button>
                </div>
              ))}
              {reviews.fields.length < 6 && (
                <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => reviews.append({ quote: "", name: "", from: "" })}>
                  <PlusIcon />
                  Add testimonial
                </Button>
              )}
            </div>
          </FormSection>

          <FormSection title="Good to know" description="Check-in times, cancellation, house rules and your address are filled in for you. Add your own questions here.">
            <div className="flex flex-col gap-4">
              <SwitchField control={control} name="info.visible" label="Show this section" />
              <InputField control={control} name="info.heading" icon={<HeadingIcon />} placeholder="Good to know" label="Heading" />
              {info.fields.map((item, index) => (
                <div key={item.id} className="flex flex-col gap-4 rounded-xl border p-4">
                  <InputField control={control} name={`info.items.${index}.title`} icon={<HeadingIcon />} placeholder="Is breakfast included?" label={`Question ${index + 1}`} />
                  <TextareaField control={control} name={`info.items.${index}.text`} icon={<TextIcon />} placeholder="Your answer" label="Answer" rows={2} />
                  <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => info.remove(index)}>
                    <TrashIcon />
                    Remove
                  </Button>
                </div>
              ))}
              {info.fields.length < 6 && (
                <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => info.append({ title: "", text: "" })}>
                  <PlusIcon />
                  Add question
                </Button>
              )}
            </div>
          </FormSection>

          <FormSection title="Contact and map" description="Shown on the contact page, the footer and the WhatsApp button. Empty fields use your property settings.">
            <div className="flex flex-col gap-4">
              <InputField control={control} name="contact.whatsapp" icon={<MessageCircleIcon />} placeholder="9812345678" label="WhatsApp number" />
              <InputField control={control} name="contact.phone" icon={<PhoneIcon />} placeholder="9812345678" label="Phone" />
              <InputField control={control} name="contact.email" icon={<MailIcon />} placeholder="stay@yourhotel.com" label="Email" type="email" />
              <InputField control={control} name="contact.address" icon={<MapPinIcon />} placeholder="Lakeside, Pokhara" label="Address" />
              <InputField control={control} name="contact.map" icon={<MapIcon />} placeholder="28.2096, 83.9595" label="Map location" description="Coordinates or a place name. In Google Maps, right click your hotel and click the numbers to copy them." />
            </div>
          </FormSection>

          <FormSection title="Social media" description="Links shown in the footer. Empty ones are hidden.">
            <div className="flex flex-col gap-4">
              <InputField control={control} name="social.facebook" icon={<LinkIcon />} placeholder="https://facebook.com/yourhotel" label="Facebook" />
              <InputField control={control} name="social.instagram" icon={<LinkIcon />} placeholder="https://instagram.com/yourhotel" label="Instagram" />
              <InputField control={control} name="social.tiktok" icon={<LinkIcon />} placeholder="https://tiktok.com/@yourhotel" label="TikTok" />
            </div>
          </FormSection>

          <FormSection title="Booking and footer">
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
