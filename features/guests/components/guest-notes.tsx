"use client"

import {
  NotebookPenIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { TextareaField } from "@/components/shared/form-fields"
import { formatDate } from "@/lib/format"

import { useAddGuestNote } from "../client/use-guests"
import { noteFormSchema } from "../schema"

export function GuestNotes({
  guestId,
  notes,
}: {
  guestId: string
  notes: { id: string; author: string; createdAt: string; text: string }[]
}) {
  const addNote = useAddGuestNote(guestId)
  const form = useForm({
    resolver: zodResolver(noteFormSchema),
    defaultValues: { text: "" },
  })

  const onSubmit = form.handleSubmit((values) =>
    addNote.mutate(values, { onSuccess: () => form.reset() })
  )

  return (
    <div className="flex flex-col gap-4 text-sm">
      {notes.map((note) => (
        <div key={note.id}>
          <p className="text-xs text-muted-foreground">
            {note.author}, {formatDate(note.createdAt)}
          </p>
          <p>{note.text}</p>
        </div>
      ))}
      <form onSubmit={onSubmit} noValidate className="flex flex-col items-start gap-3">
        <TextareaField control={form.control} name="text" icon={<NotebookPenIcon />} placeholder="Prefers a quiet room away from the road." label="Add a note" rows={2} />
        <Button type="submit" variant="outline" size="sm" disabled={addNote.isPending}>
          Save note
        </Button>
      </form>
    </div>
  )
}
