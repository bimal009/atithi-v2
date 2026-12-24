"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  PlusIcon,
  KeyRoundIcon,
  ShieldIcon,
} from "lucide-react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { InputField, SelectField } from "@/components/shared/form-fields"

import { useCreateApiKey } from "../client/use-integrations"
import { apiKeySchema, type ApiKeyValues } from "../schema"

export function CreateKeyDialog() {
  const [open, setOpen] = useState(false)
  const createKey = useCreateApiKey()
  const form = useForm<ApiKeyValues>({
    resolver: zodResolver(apiKeySchema),
    defaultValues: { name: "", access: "Read only" },
  })

  const onSubmit = form.handleSubmit((values) =>
    createKey.mutate(values, {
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
        Create key
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Create API key</DialogTitle>
            <DialogDescription>Give each tool its own key, so you can remove one alone.</DialogDescription>
          </DialogHeader>
          <InputField control={form.control} name="name" icon={<KeyRoundIcon />} label="Name" placeholder="Accounting export" />
          <SelectField control={form.control} name="access" icon={<ShieldIcon />} placeholder="Choose access" label="Access" options={["Read only", "Reservations", "Full access"]} />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={createKey.isPending}>
              Create key
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
