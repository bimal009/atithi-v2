"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Building2Icon, MailIcon, UserCogIcon, UserIcon } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldTitle } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { InputField, SelectField } from "@/components/shared/form-fields"
import { useProperties } from "@/features/properties/client/use-properties"

import type { Member } from "../api/member"
import { useInviteMember, useUpdateMember } from "../client/use-member"
import { createMemberSchema, propertyRoles, type CreateMember } from "../schema"

const NO_ACCESS = "No access"

// Without a member it adds a new one.
export function MemberDialog({ member, onClose }: { member?: Member; onClose: () => void }) {
  const { data: properties = [] } = useProperties()
  const invite = useInviteMember()
  const update = useUpdateMember()
  const form = useForm<CreateMember>({
    resolver: zodResolver(createMemberSchema),
    defaultValues: {
      name: member?.name ?? "",
      email: member?.email ?? "",
      role: member?.role === "Admin" ? "Admin" : "Member",
      properties: member?.properties.map(({ propertyId, role }) => ({ propertyId, role })) ?? [],
    },
  })
  const role = useWatch({ control: form.control, name: "role" })

  const onSubmit = form.handleSubmit((values) =>
    member
      ? update.mutate(
          { memberId: member.id, values },
          {
            onSuccess: () => {
              toast.add({ title: "Access saved", type: "success" })
              onClose()
            },
          }
        )
      : invite.mutate(values, {
          onSuccess: () => {
            toast.add({ title: `${values.name} added`, description: "Copy the invite link and send it to them.", type: "success" })
            onClose()
          },
        })
  )

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{member ? member.name : "Add person"}</DialogTitle>
            <DialogDescription>
              Managers run the property. Accountants see payments and reports. Members work at the front desk.
            </DialogDescription>
          </DialogHeader>
          {!member && (
            <>
              <InputField control={form.control} name="name" icon={<UserIcon />} placeholder="Sarita Poudel" label="Full name" />
              <InputField control={form.control} name="email" icon={<MailIcon />} placeholder="sarita@yourhotel.com" label="Email" type="email" />
            </>
          )}
          <SelectField
            control={form.control}
            name="role"
            icon={<UserCogIcon />}
            label="Works at"
            options={["Member", "Admin"]}
            labels={{ Member: "Chosen properties", Admin: "Every property, as an admin" }}
          />
          {role === "Member" && (
            <Controller
              control={form.control}
              name="properties"
              render={({ field }) => (
                <Field>
                  <FieldTitle>Role at each property</FieldTitle>
                  <ul className="flex flex-col gap-2">
                    {properties.map((property) => (
                      <li key={property.id} className="flex items-center gap-2 text-sm">
                        <Building2Icon className="size-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1 truncate">{property.name}</span>
                        <Select
                          value={field.value.find((item) => item.propertyId === property.id)?.role ?? NO_ACCESS}
                          onValueChange={(value) => {
                            const others = field.value.filter((item) => item.propertyId !== property.id)
                            const picked = propertyRoles.find((item) => item === value)
                            field.onChange(picked ? [...others, { propertyId: property.id, role: picked }] : others)
                          }}
                        >
                          <SelectTrigger className="w-36" aria-label={`Role at ${property.name}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent alignItemWithTrigger={false}>
                            {[NO_ACCESS, ...propertyRoles].map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </li>
                    ))}
                  </ul>
                </Field>
              )}
            />
          )}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={invite.isPending || update.isPending}>
              {member ? "Save access" : "Add person"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
