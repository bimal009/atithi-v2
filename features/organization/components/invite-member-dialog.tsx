"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { UserPlusIcon } from "lucide-react"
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
import { InputField, SelectField } from "@/components/shared/form-fields"
import { useProperties } from "@/features/properties/client/use-properties"

import { useInviteMember } from "../client/use-organization"
import { inviteMemberSchema, teamRoles, type InviteMemberValues } from "../schema"

export function InviteMemberDialog() {
  const [open, setOpen] = useState(false)
  const { data: properties = [] } = useProperties()
  const inviteMember = useInviteMember()
  const form = useForm<InviteMemberValues>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: { name: "", email: "", role: "Manager", access: "All properties" },
  })

  const onSubmit = form.handleSubmit((values) =>
    inviteMember.mutate(values, {
      onSuccess: () => {
        toast.add({ title: `${values.name} invited`, type: "success" })
        form.reset()
        setOpen(false)
      },
    })
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <UserPlusIcon />
        Invite person
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Invite person</DialogTitle>
            <DialogDescription>
              For people who work across properties. Invite front desk staff inside each property.
            </DialogDescription>
          </DialogHeader>
          <InputField control={form.control} name="name" label="Full name" />
          <InputField control={form.control} name="email" label="Email" type="email" />
          <SelectField control={form.control} name="role" label="Role" options={teamRoles} />
          <SelectField
            control={form.control}
            name="access"
            label="Access"
            options={["All properties", ...properties.map((property) => property.name)]}
          />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={inviteMember.isPending}>
              Send invitation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
