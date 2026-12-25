"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  UserPlusIcon,
  Building2Icon,
  MailIcon,
  UserCogIcon,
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
import { InputField, SelectField } from "@/components/shared/form-fields"
import { useProperties } from "@/features/properties/client/use-properties"

import { useInviteMember } from "../client/use-member"
import { assignableRoles, createMemberSchema, type CreateMember } from "../schema"

export function InviteMemberDialog() {
  const [open, setOpen] = useState(false)
  const { data: properties = [] } = useProperties()
  const inviteMember = useInviteMember()
  // An empty property id means every property.
  const propertyNames = {
    "": "All properties",
    ...Object.fromEntries(properties.map((property) => [property.id, property.name])),
  }
  const form = useForm<CreateMember>({
    resolver: zodResolver(createMemberSchema),
    defaultValues: { name: "", email: "", role: "Manager", propertyId: "" },
  })

  const onSubmit = form.handleSubmit((values) =>
    inviteMember.mutate(values, {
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
        Add person
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add person</DialogTitle>
            <DialogDescription>
              For people who work across properties. No invitation email is sent yet.
            </DialogDescription>
          </DialogHeader>
          <InputField control={form.control} name="name" icon={<UserIcon />} placeholder="Sarita Poudel" label="Full name" />
          <InputField control={form.control} name="email" icon={<MailIcon />} placeholder="sarita@yourhotel.com" label="Email" type="email" />
          <SelectField control={form.control} name="role" icon={<UserCogIcon />} placeholder="Choose a role" label="Role" options={assignableRoles} />
          <SelectField
            control={form.control}
            name="propertyId"
            icon={<Building2Icon />}
            placeholder="All properties"
            label="Access"
            options={Object.keys(propertyNames)}
            labels={propertyNames}
          />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={inviteMember.isPending}>
              Add person
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
