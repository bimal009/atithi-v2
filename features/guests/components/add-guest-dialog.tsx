"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  UserPlusIcon,
  GlobeIcon,
  PhoneIcon,
  UserIcon,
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
import { toast } from "@/components/ui/toast"
import { InputField } from "@/components/shared/form-fields"

import { useCreateGuest } from "../client/use-guests"
import { guestFormSchema, type GuestFormValues } from "../schema"

export function AddGuestDialog() {
  const [open, setOpen] = useState(false)
  const createGuest = useCreateGuest()
  const form = useForm<GuestFormValues>({
    resolver: zodResolver(guestFormSchema),
    defaultValues: { name: "", phone: "+977 ", country: "Nepal" },
  })

  const onSubmit = form.handleSubmit((values) =>
    createGuest.mutate(values, {
      onSuccess: () => {
        toast.add({ title: `${values.name} added`, type: "success" })
        form.reset()
        setOpen(false)
      },
    })
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <UserPlusIcon />
        Add guest
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add guest</DialogTitle>
            <DialogDescription>
              Contact details stay private to your team.
            </DialogDescription>
          </DialogHeader>
          <InputField control={form.control} name="name" icon={<UserIcon />} placeholder="Anisha Gurung" label="Full name" />
          <InputField control={form.control} name="phone" icon={<PhoneIcon />} placeholder="98XXXXXXXX" label="Mobile" type="tel" />
          <InputField control={form.control} name="country" icon={<GlobeIcon />} placeholder="Nepal" label="From" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={createGuest.isPending}>
              Save guest
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
