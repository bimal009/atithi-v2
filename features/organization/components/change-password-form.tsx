"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField } from "@/components/shared/form-fields"

import { changePasswordSchema, type ChangePasswordValues } from "../schema"

export function ChangePasswordForm() {
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current: "", next: "" },
  })

  const onSubmit = form.handleSubmit(() => {
    form.reset()
    toast.add({
      title: "Not connected yet",
      description: "Passwords will change when the backend is ready.",
      type: "info",
    })
  })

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
      <Button type="submit">Change password</Button>
    </form>
  )
}
