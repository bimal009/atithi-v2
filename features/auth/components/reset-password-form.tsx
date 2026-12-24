"use client"

import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { LockIcon } from "lucide-react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField } from "@/components/shared/form-fields"

import { useResetPassword } from "../client/use-auth"
import { resetPasswordSchema, type ResetPasswordValues } from "../schema"

export function ResetPasswordForm() {
  const router = useRouter()
  const resetPassword = useResetPassword()
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", repeat: "" },
  })

  const onSubmit = form.handleSubmit((values) =>
    resetPassword.mutate(values, {
      onSuccess: () => {
        toast.add({ title: "Password changed", type: "success" })
        router.push("/login")
      },
    })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <InputField
        control={form.control}
        name="password"
        label="New password"
        icon={<LockIcon />} hideLabel
        description="Use 10 characters or more, with a number."
        type="password"
        autoComplete="new-password"
      />
      <InputField control={form.control} name="repeat" label="Repeat new password" icon={<LockIcon />} hideLabel type="password" autoComplete="new-password" />
      <Button type="submit" size="lg" className="h-11" disabled={resetPassword.isPending}>
        Save new password
      </Button>
    </form>
  )
}
