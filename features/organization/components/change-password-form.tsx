"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField } from "@/components/shared/form-fields"

import { useChangePassword } from "../client/use-organization"
import { changePasswordSchema, type ChangePasswordValues } from "../schema"

export function ChangePasswordForm() {
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current: "", next: "" },
  })

  const changePassword = useChangePassword()

  const onSubmit = form.handleSubmit((values) =>
    changePassword.mutate(values, {
      onSuccess: () => {
        form.reset()
        toast.add({ title: "Password changed", description: "Other devices were logged out.", type: "success" })
      },
      onError: (error) => toast.add({ title: error.message, type: "error" }),
    })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col items-start gap-4">
      <InputField control={form.control} name="current" label="Current password" type="password" autoComplete="current-password" />
      <InputField
        control={form.control}
        name="next"
        label="New password"
        description="Use 10 characters or more, with a number."
        type="password"
        autoComplete="new-password"
      />
      <Button type="submit" disabled={changePassword.isPending}>
        Change password
      </Button>
    </form>
  )
}
