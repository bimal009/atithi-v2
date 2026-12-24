"use client"

import {
  PlusIcon,
  TrashIcon,
  HeadingIcon,
  LinkIcon,
  MousePointerClickIcon,
  TextIcon,
} from "lucide-react"
import { Controller, useFieldArray, type Control } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Field, FieldTitle } from "@/components/ui/field"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { InputField, SwitchField, TextareaField } from "@/components/shared/form-fields"

import { siteThemes, type SiteSection, type WebsiteFormValues } from "../schema"

export function EditorPanel({
  control,
  section,
}: {
  control: Control<WebsiteFormValues>
  section: SiteSection
}) {
  const { fields, append, remove } = useFieldArray({ control, name: "menu.items" })

  if (section === "menu") {
    return (
      <>
        <h2 className="font-semibold">Menu</h2>
        {fields.map((item, index) => (
          <div key={item.id} className="flex items-end gap-2">
            <InputField control={control} name={`menu.items.${index}.label`} icon={<LinkIcon />} placeholder="Rooms" label={`Item ${index + 1}`} />
            <Button type="button" variant="ghost" size="icon" aria-label={`Remove item ${index + 1}`} onClick={() => remove(index)}>
              <TrashIcon />
            </Button>
          </div>
        ))}
        {fields.length < 6 && (
          <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => append({ label: "New page" })}>
            <PlusIcon />
            Add menu item
          </Button>
        )}
        <InputField control={control} name="menu.button" icon={<MousePointerClickIcon />} placeholder="Book now" label="Button text" />
      </>
    )
  }

  if (section === "rooms") {
    return (
      <>
        <h2 className="font-semibold">Rooms</h2>
        <InputField control={control} name="rooms.heading" icon={<HeadingIcon />} placeholder="Our rooms" label="Heading" />
        <div>
          <SwitchField control={control} name="rooms.visible" label="Show this section" />
          <SwitchField control={control} name="rooms.showPrice" label="Show starting price" />
        </div>
        <p className="text-xs text-muted-foreground">Names, photos and prices come from Room types.</p>
      </>
    )
  }

  if (section === "about") {
    return (
      <>
        <h2 className="font-semibold">About</h2>
        <InputField control={control} name="about.heading" icon={<HeadingIcon />} placeholder="About us" label="Heading" />
        <TextareaField control={control} name="about.text" icon={<TextIcon />} placeholder="What makes a stay here good." label="Text" rows={5} />
        <SwitchField control={control} name="about.visible" label="Show this section" />
      </>
    )
  }

  if (section === "footer") {
    return (
      <>
        <h2 className="font-semibold">Footer</h2>
        <p className="text-sm text-muted-foreground">
          The address and phone number come from the property settings.
        </p>
      </>
    )
  }

  return (
    <>
      <h2 className="font-semibold">Hero</h2>
      <InputField control={control} name="hero.heading" icon={<HeadingIcon />} placeholder="Wake up to the lake" label="Heading" />
      <TextareaField control={control} name="hero.text" icon={<TextIcon />} placeholder="One or two lines about your hotel." label="Text" />
      <h2 className="border-t pt-4 font-semibold">Site style</h2>
      <Controller
        control={control}
        name="theme"
        render={({ field }) => (
          <Field>
            <FieldTitle>Colours</FieldTitle>
            <ToggleGroup
              aria-label="Colours"
              variant="outline"
              className="grid! w-full grid-cols-2"
              value={[field.value]}
              onValueChange={(value) => value[0] && field.onChange(value[0])}
            >
              {siteThemes.map((theme) => (
                <ToggleGroupItem
                  key={theme}
                  value={theme}
                  className="justify-start capitalize aria-pressed:border-primary aria-pressed:bg-accent"
                >
                  <span data-site-theme={theme} className="flex">
                    <span className="size-4 rounded-l-sm bg-primary" />
                    <span className="size-4 rounded-r-sm bg-accent" />
                  </span>
                  {theme}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Field>
        )}
      />
    </>
  )
}
