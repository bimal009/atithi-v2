"use client"

import {
  MessageSquareIcon,
  TagIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField, SelectField, TextareaField } from "@/components/shared/form-fields"
import { TEMPLATE_CATEGORY } from "@/lib/core/types"

import type { getTemplates } from "../api/inbox"
import { useSaveTemplate, useSubmitTemplate } from "../client/use-inbox"
import {
  templateFormSchema,
  templateLanguages,
  templateVariables,
  type TemplateFormValues,
} from "../schema"

type MessageTemplate = Awaited<ReturnType<typeof getTemplates>>["items"][number]

export function TemplateForm({
  propertyId,
  template,
  onCreated,
}: {
  propertyId: string
  template?: MessageTemplate
  onCreated: (templateId: string) => void
}) {
  const saveTemplate = useSaveTemplate(propertyId, template?.id)
  const submitTemplate = useSubmitTemplate()
  const form = useForm<TemplateFormValues>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: {
      name: template?.name ?? "",
      text: template?.text ?? "",
      category: template?.category ?? "utility",
      language: template?.language ?? "English",
    },
  })

  const onSubmit = form.handleSubmit((values) =>
    saveTemplate.mutate(values, {
      onSuccess: (saved) => {
        toast.add({ title: "Template saved", type: "success" })
        form.reset(values)
        onCreated(saved.id)
      },
    })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <InputField control={form.control} name="name" icon={<TagIcon />} placeholder="Booking confirmation" label="Name" />
      <TextareaField control={form.control} name="text" icon={<MessageSquareIcon />} placeholder={"Namaste {guest_name}, your booking is confirmed."} label="Message" rows={8} />
      <div>
        <p className="mb-2 text-sm font-medium">Insert</p>
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(templateVariables).map((variable) => (
            <Button
              key={variable}
              type="button"
              variant="outline"
              size="xs"
              className="font-mono"
              onClick={() =>
                form.setValue("text", `${form.getValues("text")} {${variable}}`, {
                  shouldDirty: true,
                })
              }
            >
              {`{${variable}}`}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          control={form.control}
          name="category"
          label="Type"
          options={TEMPLATE_CATEGORY.options}
          labels={{ utility: "About a booking", marketing: "Offer or news" }}
        />
        <SelectField control={form.control} name="language" label="Language" options={templateLanguages} />
      </div>
      {template?.whatsappStatus === "REJECTED" && (
        <p className="text-sm text-destructive">
          WhatsApp did not approve this{template.whatsappReason && `: ${template.whatsappReason.toLowerCase().replaceAll("_", " ")}`}. Change the message and send it again.
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {template && !template.whatsappStatus && (
          <Button data-ph-capture-attribute-button="submit_template"
            type="button"
            variant="outline"
            // Only the saved text is sent.
            disabled={submitTemplate.isPending || form.formState.isDirty}
            onClick={() =>
              submitTemplate.mutate(template.id, {
                onSuccess: () =>
                  toast.add({ title: "Sent to WhatsApp", description: "Approval can take up to a day.", type: "success" }),
              })
            }
          >
            Send to WhatsApp for approval
          </Button>
        )}
        <Button type="submit" disabled={saveTemplate.isPending}>
          Save template
        </Button>
      </div>
    </form>
  )
}
