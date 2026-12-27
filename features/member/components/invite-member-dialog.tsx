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
import { Controller, useForm } from "react-hook-form"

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
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldError, FieldLabel, FieldTitle } from "@/components/ui/field"
import { InputField, SelectField } from "@/components/shared/form-fields"
import { useProperties } from "@/features/properties/client/use-properties"

import { useInviteMember } from "../client/use-member"
import { assignableRoles, createMemberSchema, type CreateMember } from "../schema"

export function InviteMemberDialog() {
  const [open, setOpen] = useState(false)
  const { data: properties = [] } = useProperties()
  const inviteMember = useInviteMember()
  const form = useForm<CreateMember>({
    resolver: zodResolver(createMemberSchema),
    defaultValues: { name: "", email: "", role: "Manager", propertyIds: [] },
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
          <Controller
            control={form.control}
            name="propertyIds"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldTitle>Access</FieldTitle>
                <p className="text-sm text-muted-foreground">
                  Choose the properties this person can manage.
                </p>
                <ul className="flex flex-col gap-2">
                  {properties.map((property) => {
                    const checked = field.value.includes(property.id)
                    return (
                      <li key={property.id} className="flex items-center gap-3">
                        <Checkbox
                          id={`property-${property.id}`}
                          checked={checked}
                          onCheckedChange={(next) =>
                            field.onChange(
                              next
                                ? [...field.value, property.id]
                                : field.value.filter((id) => id !== property.id),
                            )
                          }
                        />
                        <FieldLabel htmlFor={`property-${property.id}`} className="flex-1">
                          <Building2Icon className="size-4" />
                          {property.name}
                        </FieldLabel>
                      </li>
                    )
                  })}
                </ul>
                <FieldError className="text-sm" errors={[fieldState.error]} />
              </Field>
            )}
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
