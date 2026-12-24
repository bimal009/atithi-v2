"use client"

import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  CheckIcon,
  SendIcon,
  XIcon,
  MailIcon,
  UserIcon,
} from "lucide-react"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { InputField, RadioField } from "@/components/shared/form-fields"
import { SectionCard } from "@/components/shared/section-card"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useInviteStaff } from "../client/use-staff"
import {
  inviteStaffSchema,
  ROLE_ACCESS,
  staffRoles,
  type InviteStaffValues,
} from "../schema"

export function InviteStaffForm() {
  const router = useRouter()
  const { base } = usePropertyPath()
  const inviteStaff = useInviteStaff()
  const form = useForm<InviteStaffValues>({
    resolver: zodResolver(inviteStaffSchema),
    defaultValues: { name: "", email: "", role: "Front desk" },
  })
  const role = useWatch({ control: form.control, name: "role" })

  const onSubmit = form.handleSubmit((values) =>
    inviteStaff.mutate(values, {
      onSuccess: () => {
        toast.add({ title: `${values.name} invited`, type: "success" })
        router.push(`${base}/staff`)
      },
    })
  )

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid max-w-6xl items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]"
    >
      <Card>
        <CardContent className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField control={form.control} name="name" icon={<UserIcon />} placeholder="Sarita Poudel" label="Full name" />
            <InputField control={form.control} name="email" icon={<MailIcon />} placeholder="sarita@yourhotel.com" label="Email" type="email" />
          </div>
          <RadioField
            control={form.control}
            name="role"
            label="Role"
            options={staffRoles.map((value) => ({
              value,
              description: ROLE_ACCESS[value].description,
            }))}
          />
          <Button type="submit" className="self-end" disabled={inviteStaff.isPending}>
            <SendIcon />
            {inviteStaff.isPending ? "Sending" : "Send invitation"}
          </Button>
        </CardContent>
      </Card>
      <SectionCard title={`What ${role} can see`}>
        <ul className="flex flex-col gap-2.5">
          {ROLE_ACCESS[role].can.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <CheckIcon className="size-4 text-success" />
              {item}
            </li>
          ))}
          {ROLE_ACCESS[role].cannot.map((item) => (
            <li key={item} className="flex items-center gap-2 text-muted-foreground">
              <XIcon className="size-4" />
              {item}
              <span className="sr-only">, not allowed</span>
            </li>
          ))}
        </ul>
      </SectionCard>
    </form>
  )
}
