"use client"

import {
  MessageSquareIcon,
  TagIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField, TextareaField } from "@/components/shared/form-fields"

import { useSaveTemplate } from "../client/use-inbox"
import {
  templateFormSchema,
  type MessageTemplate,
  type TemplateFormValues,
} from "../schema"

const variables = ["guest_name", "room_type", "check_in_time", "balance_due", "map_link"]

export function TemplateForm({ template }: { template: MessageTemplate }) {
  const saveTemplate = useSaveTemplate(template.id)
  const form = useForm<TemplateFormValues>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: { name: template.name, text: template.text },
  })

  const onSubmit = form.handleSubmit((values) =>
    saveTemplate.mutate(values, {
      onSuccess: () => toast.add({ title: "Template saved", type: "success" }),
    })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <InputField control={form.control} name="name" icon={<TagIcon />} placeholder="Booking confirmation" label="Name" />
      <TextareaField control={form.control} name="text" icon={<MessageSquareIcon />} placeholder={"Namaste {guest}, your booking is confirmed."} label="Message" rows={8} />
      <div>
        <p className="mb-2 text-sm font-medium">Insert</p>
        <div className="flex flex-wrap gap-1.5">
          {variables.map((variable) => (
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
      <Button type="submit" className="self-end" disabled={saveTemplate.isPending}>
        Save template
      </Button>
    </form>
  )
}
