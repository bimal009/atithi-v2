"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { InputField } from "@/components/shared/form-fields"
import { websiteTemplates } from "@/features/website/api/website"
import { TemplateThumbnail } from "@/features/website/components/template-thumbnail"

import { useSaveStep } from "../client/use-onboarding"
import { websiteStepSchema, type WebsiteStep } from "../schema"
import { StepShell } from "./step-shell"

export function WebsiteStepForm({ values }: { values: WebsiteStep }) {
  const save = useSaveStep("/onboarding/complete")
  const form = useForm<WebsiteStep>({
    resolver: zodResolver(websiteStepSchema),
    defaultValues: values,
  })

  return (
    <StepShell
      step={4}
      title="Pick a website template"
      description="Your name, photos, rooms and prices are filled in for you. You can change template at any time."
      isPending={save.isPending}
      onSubmit={form.handleSubmit((website) => save.mutate({ website }))}
    >
      <Controller
        control={form.control}
        name="template"
        render={({ field }) => (
          <RadioGroup
            aria-label="Template"
            value={field.value}
            onValueChange={field.onChange}
            className="grid gap-4 sm:grid-cols-2"
          >
            {websiteTemplates.map((template) => (
              <FieldLabel key={template.id} htmlFor={template.id} className="overflow-hidden bg-card">
                <TemplateThumbnail templateId={template.id} />
                <Field orientation="horizontal" className="border-t">
                  <FieldContent>
                    <FieldTitle>{template.name}</FieldTitle>
                    <FieldDescription className="text-xs">{template.description}</FieldDescription>
                  </FieldContent>
                  <RadioGroupItem id={template.id} value={template.id} />
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
        )}
      />
      <div className="max-w-md">
          <InputField
            control={form.control}
            name="address"
            label="Your free web address"
            description="You can connect your own domain later."
            suffix=".hiatithi.com"
          />
      </div>
    </StepShell>
  )
}
