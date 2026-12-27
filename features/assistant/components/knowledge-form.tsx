"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { BookOpenIcon, TagIcon } from "lucide-react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { InputField, TextareaField } from "@/components/shared/form-fields"

import type { getKnowledge } from "../api/knowledge"
import { useSaveKnowledge } from "../client/use-knowledge"
import { knowledgeFormSchema, type KnowledgeFormValues } from "../knowledge"

export function KnowledgeForm({
  propertyId,
  entry,
  onSaved,
}: {
  propertyId: string
  entry?: Awaited<ReturnType<typeof getKnowledge>>["items"][number]
  onSaved: (knowledgeId: string) => void
}) {
  const save = useSaveKnowledge(propertyId, entry?.id)
  const form = useForm<KnowledgeFormValues>({
    resolver: zodResolver(knowledgeFormSchema),
    defaultValues: { title: entry?.title ?? "", content: entry?.content ?? "" },
  })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: ({ id }) => {
        toast.add({ title: "Saved. The assistant can use it now.", type: "success" })
        onSaved(id)
      },
    })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <InputField control={form.control} name="title" icon={<TagIcon />} placeholder="Airport pickup" label="Title" />
      <TextareaField
        control={form.control}
        name="content"
        icon={<BookOpenIcon />}
        placeholder="We pick guests up from Pokhara airport for NPR 800. Tell us the flight number a day before."
        label="What guests should know"
        rows={12}
      />
      <Button type="submit" className="self-end" disabled={save.isPending}>
        {save.isPending && <Spinner />}
        Save
      </Button>
    </form>
  )
}
