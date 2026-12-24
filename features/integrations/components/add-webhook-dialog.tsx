"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  PlusIcon,
  LinkIcon,
  ZapIcon,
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
import { InputField, SelectField } from "@/components/shared/form-fields"

import { useCreateWebhook } from "../client/use-integrations"
import { webhookEvents, webhookSchema, type WebhookValues } from "../schema"

export function AddWebhookDialog() {
  const [open, setOpen] = useState(false)
  const createWebhook = useCreateWebhook()
  const form = useForm<WebhookValues>({
    resolver: zodResolver(webhookSchema),
    defaultValues: { url: "https://", event: "reservation.created" },
  })

  const onSubmit = form.handleSubmit((values) =>
    createWebhook.mutate(values, {
      onSuccess: () => {
        form.reset()
        setOpen(false)
      },
    })
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon />
        Add endpoint
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add endpoint</DialogTitle>
          </DialogHeader>
          <InputField control={form.control} name="url" icon={<LinkIcon />} placeholder="https://example.com/webhooks/bookings" label="Address" type="url" />
          <SelectField control={form.control} name="event" icon={<ZapIcon />} placeholder="Choose an event" label="Event" options={webhookEvents} />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={createWebhook.isPending}>
              Add endpoint
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
