"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  PlusIcon,
  HashIcon,
  MessageSquareIcon,
} from "lucide-react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "@/components/ui/toast"
import { InputField, TextareaField } from "@/components/shared/form-fields"

import { useAddQuickReply } from "../client/use-inbox"
import { quickReplyFormSchema, type QuickReplyFormValues } from "../schema"

export function AddQuickReplyDialog({ propertyId }: { propertyId: string }) {
  const [open, setOpen] = useState(false)
  const addQuickReply = useAddQuickReply(propertyId)
  const form = useForm<QuickReplyFormValues>({
    resolver: zodResolver(quickReplyFormSchema),
    defaultValues: { shortcut: "/", text: "" },
  })

  const onSubmit = form.handleSubmit((values) =>
    addQuickReply.mutate(values, {
      onSuccess: () => {
        toast.add({ title: `${values.shortcut} added`, type: "success" })
        form.reset()
        setOpen(false)
      },
    })
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon />
        Add quick reply
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add quick reply</DialogTitle>
          </DialogHeader>
          <InputField control={form.control} name="shortcut" icon={<HashIcon />} placeholder="/wifi" label="Shortcut" />
          <TextareaField control={form.control} name="text" icon={<MessageSquareIcon />} placeholder="Our Wi-Fi name is on the card in your room." label="Reply" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={addQuickReply.isPending}>
              Save reply
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
